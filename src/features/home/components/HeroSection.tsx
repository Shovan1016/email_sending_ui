import { motion } from 'framer-motion'
import { ArrowRight, Code2 } from 'lucide-react'

const spring = { type: 'spring', stiffness: 260, damping: 20 } as const

export function HeroSection() {
  return (
    <section className="text-center space-y-8 pt-8">
      {/* Badge */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ ...spring, delay: 0 }}
        className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-violet-500/30 bg-violet-500/10 text-violet-400 text-xs font-medium"
      >
        <span className="size-1.5 rounded-full bg-violet-400 animate-pulse" />
        React 18 · TanStack Router · Tailwind v4
      </motion.div>

      {/* Headline */}
      <motion.h1
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ ...spring, delay: 0.05 }}
        className="text-5xl md:text-7xl font-bold tracking-tight"
      >
        <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-teal-400 bg-clip-text text-transparent">
          Build fast.
        </span>
        <br />
        <span className="text-zinc-50">Ship dark.</span>
      </motion.h1>

      {/* Sub-headline */}
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ ...spring, delay: 0.15 }}
        className="text-lg md:text-xl text-zinc-400 max-w-2xl mx-auto leading-relaxed"
      >
        A production-ready foundation with type-safe routing, server-state
        management, and a playful dark design system — ready for day one.
      </motion.p>

      {/* CTAs */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ ...spring, delay: 0.25 }}
        className="flex flex-wrap justify-center gap-4"
      >
        <motion.button
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 400, damping: 17 }}
          className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold transition-colors shadow-lg shadow-violet-900/40"
        >
          Get Started <ArrowRight size={15} />
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 400, damping: 17 }}
          className="flex items-center gap-2 px-5 py-2.5 rounded-lg border border-zinc-700 text-zinc-300 hover:bg-zinc-800 hover:text-zinc-50 hover:border-zinc-600 text-sm font-semibold transition-all"
        >
          <Code2 size={15} />
          View Source
        </motion.button>
      </motion.div>
    </section>
  )
}
