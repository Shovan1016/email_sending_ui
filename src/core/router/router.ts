import { createRouter } from '@tanstack/react-router'
import { routeTree } from '@/routeTree.gen'
import type { AuthContextValue } from '@/core/providers/AuthContext'

export interface RouterContext {
  auth: AuthContextValue
}

export const router = createRouter({
  routeTree,
  defaultPreload: 'intent',
  context: {
    auth: {
      user: null,
      isAuthenticated: false,
      isLoading: false,
      logout: () => {},
    } satisfies AuthContextValue,
  },
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
