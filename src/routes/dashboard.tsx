import { createFileRoute, redirect, Link } from '@tanstack/react-router'
import { tokenStore } from '@/core/auth/tokenStore'
import { motion } from 'framer-motion'
import { User, Settings, Activity, ArrowRight } from 'lucide-react'
import { useAuth } from '@/core/providers/AuthContext'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card'
import { UserAvatar } from '@/shared/components/UserAvatar'

export const Route = createFileRoute('/dashboard')({
  beforeLoad: ({ context, location }) => {
    // tokenStore.hasSession() is synchronous — covers the window right after
    // login where tokens are stored but AuthContext hasn't re-rendered yet.
    if (!context.auth.isAuthenticated && !tokenStore.hasSession()) {
      throw redirect({ to: '/login', search: { redirect: location.href } })
    }
  },
  component: DashboardPage,
})

const stats = [
  { label: 'Active sessions', value: '1', icon: Activity, color: 'text-teal-400', bg: 'bg-teal-400/10' },
  { label: 'Profile completion', value: '80%', icon: User, color: 'text-violet-400', bg: 'bg-violet-400/10' },
  { label: 'Account status', value: 'Active', icon: Settings, color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
]

function DashboardPage() {
  const { user } = useAuth()

  if (!user) return null

  return (
    <div className="container mx-auto px-4 py-12 space-y-10">
      {/* Welcome hero */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 22 }}
        className="flex items-center gap-5"
      >
        <UserAvatar user={user} className="h-16 w-16 ring-2 ring-violet-500/40 text-xl" />

        <div>
          <p className="text-sm text-zinc-400 mb-0.5">Welcome back</p>
          <h1 className="text-3xl font-bold text-zinc-50">
            {user.firstName} {user.lastName}
          </h1>
          <p className="text-sm text-zinc-500 mt-0.5">{user.email}</p>
        </div>
      </motion.div>

      {/* Stats */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 22, delay: 0.08 }}
        className="grid grid-cols-1 sm:grid-cols-3 gap-4"
      >
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 24, delay: 0.1 + i * 0.06 }}
          >
            <Card className="bg-zinc-900 border-zinc-800">
              <CardContent className="p-5 flex items-center gap-4">
                <div className={`p-2.5 rounded-xl ${stat.bg}`}>
                  <stat.icon className={`${stat.color}`} size={20} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-zinc-50">{stat.value}</p>
                  <p className="text-xs text-zinc-500 mt-0.5">{stat.label}</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      {/* Quick actions */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 22, delay: 0.2 }}
      >
        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader>
            <CardTitle className="text-zinc-50">Quick actions</CardTitle>
            <CardDescription className="text-zinc-400">
              Manage your account and settings
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Link to="/profile">
              <motion.div
                whileHover={{ x: 4 }}
                transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                className="flex items-center justify-between p-4 rounded-xl border border-zinc-800 hover:border-zinc-700 hover:bg-zinc-800/50 transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-violet-500/10">
                    <User className="text-violet-400" size={16} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-zinc-200 group-hover:text-zinc-50 transition-colors">
                      Edit profile
                    </p>
                    <p className="text-xs text-zinc-500">Update your name, email, and avatar</p>
                  </div>
                </div>
                <ArrowRight size={15} className="text-zinc-600 group-hover:text-zinc-400 transition-colors" />
              </motion.div>
            </Link>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )
}
