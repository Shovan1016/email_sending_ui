import { useMutation, useQueryClient } from '@tanstack/react-query'
import { authClient } from '@/core/auth/authClient'
import { tokenStore } from '@/core/auth/tokenStore'
import { profileKeys } from '@/features/profile/api/queries'
import type { LoginPayload, SignupPayload, AuthTokens } from './types'
import type { UserProfile } from '@/features/profile/api/types'

// ─── Login ────────────────────────────────────────────────────────────────

export function useLogin() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (payload: LoginPayload) => {
      const { data } = await authClient.post<AuthTokens>('/auth/login', payload)
      return data
    },
    onSuccess: async (tokens) => {
      tokenStore.setAccessToken(tokens.accessToken)
      tokenStore.setRefreshToken(tokens.refreshToken)
      // Fetch the profile and write it directly to cache via setQueryData.
      // This notifies useProfile's observer (even while enabled=false) so
      // AuthProvider re-renders with real user data before navigate() fires.
      const { data: profile } = await authClient.get<UserProfile>('/user/profile')
      queryClient.setQueryData(profileKeys.detail(), profile)
    },
  })
}

// ─── Signup ───────────────────────────────────────────────────────────────

export function useSignup() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (payload: SignupPayload) => {
      const { data } = await authClient.post<AuthTokens>('/auth/signup', payload)
      return data
    },
    onSuccess: async (tokens) => {
      tokenStore.setAccessToken(tokens.accessToken)
      tokenStore.setRefreshToken(tokens.refreshToken)
      const { data: profile } = await authClient.get<UserProfile>('/user/profile')
      queryClient.setQueryData(profileKeys.detail(), profile)
    },
  })
}

// ─── Logout ───────────────────────────────────────────────────────────────

export function useLogout() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      const refreshToken = tokenStore.getRefreshToken()
      // Best-effort — don't block on network failure
      if (refreshToken) {
        await authClient.post('/auth/logout', { refreshToken }).catch(() => undefined)
      }
    },
    onSettled: () => {
      tokenStore.clearAll()
      queryClient.clear()
      // Hard navigation: guarantees a clean page reload with no stale React state.
      // SPA navigate() has a race with queryClient.clear() re-renders.
      window.location.href = '/'
    },
  })
}
