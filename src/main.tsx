import { StrictMode } from 'react'
import ReactDOM from 'react-dom/client'
import { RouterProvider } from '@tanstack/react-router'
import { CoreProvider } from '@/core/providers/CoreProvider'
import { useAuth } from '@/core/providers/AuthContext'
import { router } from '@/core/router/router'
import '@/index.css'

/**
 * InnerApp reads auth state and passes it into the router context.
 * Must be rendered inside CoreProvider so useAuth() is available.
 */
function InnerApp() {
  const auth = useAuth()
  return <RouterProvider router={router} context={{ auth }} />
}

const rootElement = document.getElementById('root')!

if (!rootElement.innerHTML) {
  ReactDOM.createRoot(rootElement).render(
    <StrictMode>
      <CoreProvider>
        <InnerApp />
      </CoreProvider>
    </StrictMode>,
  )
}
