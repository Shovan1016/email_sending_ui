import {
  createContext,
  useContext,
  useCallback,
  type ReactNode,
} from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useProfile } from '@/features/profile/api/queries'
import { tokenStore } from '@/core/auth/tokenStore'
import type { UserProfile } from '@/features/profile/api/types'

// ─── Context shape ────────────────────────────────────────────────────────

export interface AuthContextValue {
  user: UserProfile | null
  isAuthenticated: boolean
  /** True while the initial profile fetch is in-flight (page load with a stored refresh token). */
  isLoading: boolean
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

// ─── Provider ─────────────────────────────────────────────────────────────

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()

  // useProfile is enabled only when a session token exists.
  // On page refresh: accessToken is gone but refreshToken is in localStorage.
  // The 401 interceptor in authClient will silently refresh and retry.
  const {
    data: user = null,
    isLoading,
  } = useProfile()

  const logout = useCallback(() => {
    tokenStore.clearAll()
    queryClient.clear()
    // Hard navigate to flush all in-memory state
    window.location.href = '/'
  }, [queryClient])

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading: isLoading && tokenStore.hasSession(),
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

// ─── Hook ─────────────────────────────────────────────────────────────────

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
