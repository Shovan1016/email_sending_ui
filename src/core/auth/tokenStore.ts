/**
 * Token Store
 *
 * - Access token: in-memory only (lost on page refresh — interceptor re-hydrates via refresh)
 * - Refresh token: localStorage key 'rt'
 *
 * Never expose these via React state or context — they live at module scope
 * so the Axios interceptor can read/write them synchronously.
 */

const RT_KEY = 'rt'

let _accessToken: string | null = null

export const tokenStore = {
  getAccessToken(): string | null {
    return _accessToken
  },

  setAccessToken(token: string | null): void {
    _accessToken = token
  },

  getRefreshToken(): string | null {
    try {
      return localStorage.getItem(RT_KEY)
    } catch {
      return null
    }
  },

  setRefreshToken(token: string | null): void {
    try {
      if (token) localStorage.setItem(RT_KEY, token)
      else localStorage.removeItem(RT_KEY)
    } catch {
      // localStorage unavailable (e.g. private browsing in some browsers)
    }
  },

  clearAll(): void {
    _accessToken = null
    try {
      localStorage.removeItem(RT_KEY)
    } catch {
      // noop
    }
  },

  hasSession(): boolean {
    return !!this.getRefreshToken()
  },
} as const
