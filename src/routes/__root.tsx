import { createRootRouteWithContext, Outlet } from '@tanstack/react-router'
import { TanStackRouterDevtools } from '@tanstack/router-devtools'
import { ErrorBoundary } from 'react-error-boundary'
import { Navbar } from '@/shared/components/Layout/Navbar'
import { Footer } from '@/shared/components/Layout/Footer'
import { ErrorFallback } from '@/shared/components/ErrorFallback'
import { Toaster } from '@/shared/components/ui/sonner'
import type { RouterContext } from '@/core/router/router'

export const Route = createRootRouteWithContext<RouterContext>()({
  component: RootLayout,
})

function RootLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-zinc-950 text-zinc-50">
      <Navbar />
      <main className="flex-1">
        <ErrorBoundary FallbackComponent={ErrorFallback}>
          <Outlet />
        </ErrorBoundary>
      </main>
      <Footer />
      <Toaster />
      {import.meta.env.DEV && (
        <TanStackRouterDevtools position="bottom-right" />
      )}
    </div>
  )
}
