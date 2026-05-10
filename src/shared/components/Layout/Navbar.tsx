import { Link } from '@tanstack/react-router'
import { Zap, LogOut, LayoutDashboard } from 'lucide-react'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { useAuth } from '@/core/providers/AuthContext'
import { useLogout } from '@/features/auth/api/mutations'
import { UserAvatar } from '@/shared/components/UserAvatar'
import { Button } from '@/shared/components/ui/button'

export function Navbar() {
  const { user, isAuthenticated, isLoading } = useAuth()
  const { mutate: logout, isPending: isLoggingOut } = useLogout()

  const handleLogout = () => {
    logout(undefined, { onError: () => toast.error('Logout failed') })
  }

  return (
    <header className="sticky top-0 z-50 bg-zinc-900/80 backdrop-blur-sm border-b border-zinc-800">
      <nav className="container mx-auto px-4 h-16 flex items-center justify-between">
        {/* Brand */}
        <Link
          to="/"
          className="flex items-center gap-2 text-violet-400 font-bold text-lg hover:text-violet-300 transition-colors"
        >
          <Zap size={20} />
          <span>AppName</span>
        </Link>

        {/* Nav actions */}
        <div className="flex items-center gap-3">
          {isLoading ? (
            <div className="flex items-center gap-3">
              <div className="h-8 w-20 rounded-lg bg-zinc-800 animate-pulse" />
              <div className="h-8 w-8 rounded-full bg-zinc-800 animate-pulse" />
            </div>
          ) : isAuthenticated && user ? (
            <motion.div
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 24 }}
              className="flex items-center gap-3"
            >
              <Link
                to="/dashboard"
                className="hidden sm:flex items-center gap-1.5 text-sm text-zinc-400 hover:text-zinc-50 transition-colors"
                activeProps={{ className: 'hidden sm:flex items-center gap-1.5 text-sm text-zinc-50' }}
              >
                <LayoutDashboard size={15} />
                Dashboard
              </Link>

              <Link to="/profile" className="flex items-center gap-2 group">
                <UserAvatar
                  user={user}
                  className="h-8 w-8 ring-2 ring-transparent group-hover:ring-violet-500 transition-all"
                />
                <span className="hidden sm:block text-sm font-medium text-zinc-200 group-hover:text-zinc-50 transition-colors">
                  {user.firstName}
                </span>
              </Link>

              <Button
                variant="ghost"
                size="icon"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="text-zinc-400 hover:text-red-400 hover:bg-red-400/10"
                aria-label="Log out"
              >
                <LogOut size={15} />
              </Button>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 24 }}
              className="flex items-center gap-2"
            >
              <Link
                to="/login"
                className="text-sm text-zinc-400 hover:text-zinc-50 transition-colors px-3 py-1.5"
              >
                Log in
              </Link>
              <Link to="/signup">
                <Button size="sm" className="bg-violet-600 hover:bg-violet-500 text-white">
                  Sign up
                </Button>
              </Link>
            </motion.div>
          )}
        </div>
      </nav>
    </header>
  )
}
