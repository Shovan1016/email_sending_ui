/**
 * Auth Service Axios Client
 *
 * Dedicated instance for VITE_AUTH_URL.
 * Handles: access token injection, silent 401 refresh with queue/lock,
 * and redirect to /login on refresh failure.
 */

import axios, { type InternalAxiosRequestConfig } from 'axios'
import { tokenStore } from './tokenStore'

const AUTH_BASE = import.meta.env.VITE_AUTH_URL ?? 'http://localhost:3000'

export const authClient = axios.create({
  baseURL: AUTH_BASE,
  headers: { 'Content-Type': 'application/json' },
  timeout: 10_000,
})

// ─── Refresh queue/lock ────────────────────────────────────────────────────

type QueueEntry = {
  resolve: (token: string) => void
  reject: (err: unknown) => void
}

let isRefreshing = false
const failedQueue: QueueEntry[] = []

function processQueue(error: unknown, newToken: string | null): void {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) reject(error)
    else resolve(newToken!)
  })
  failedQueue.length = 0
}

// ─── Request interceptor — attach access token ────────────────────────────

authClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = tokenStore.getAccessToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// ─── Response interceptor — handle 401 with silent refresh ───────────────

authClient.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!axios.isAxiosError(error)) return Promise.reject(error)

    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean
    }

    // Only handle 401s that haven't already been retried
    if (error.response?.status !== 401 || originalRequest._retry) {
      return Promise.reject(error)
    }

    // Skip the interceptor for the refresh endpoint itself to avoid infinite loops
    if (originalRequest.url?.includes('/auth/refresh')) {
      return Promise.reject(error)
    }

    const refreshToken = tokenStore.getRefreshToken()
    if (!refreshToken) {
      tokenStore.clearAll()
      window.location.href = '/login'
      return Promise.reject(error)
    }

    // Another refresh is already in-flight — queue this request
    if (isRefreshing) {
      return new Promise<string>((resolve, reject) => {
        failedQueue.push({ resolve, reject })
      }).then((newToken) => {
        originalRequest.headers.Authorization = `Bearer ${newToken}`
        return authClient(originalRequest)
      })
    }

    // We are the first — acquire the lock
    originalRequest._retry = true
    isRefreshing = true

    try {
      // Use a raw axios call (not authClient) to avoid re-triggering this interceptor
      const { data } = await axios.post<{
        accessToken: string
        refreshToken: string
      }>(`${AUTH_BASE}/auth/refresh`, { refreshToken })

      tokenStore.setAccessToken(data.accessToken)
      tokenStore.setRefreshToken(data.refreshToken)

      processQueue(null, data.accessToken)

      originalRequest.headers.Authorization = `Bearer ${data.accessToken}`
      return authClient(originalRequest)
    } catch (refreshError) {
      processQueue(refreshError, null)
      tokenStore.clearAll()
      window.location.href = '/login'
      return Promise.reject(refreshError)
    } finally {
      isRefreshing = false
    }
  },
)

