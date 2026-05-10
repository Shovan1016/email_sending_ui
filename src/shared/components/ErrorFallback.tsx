import { motion } from 'framer-motion'
import type { FallbackProps } from 'react-error-boundary'
import { AlertTriangle, RotateCcw } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'

export function ErrorFallback({ error, resetErrorBoundary }: FallbackProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 24 }}
      className="flex flex-col items-center justify-center min-h-[60vh] gap-6 px-4 text-center"
    >
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 400, damping: 20, delay: 0.1 }}
        className="p-4 rounded-full bg-red-500/10 border border-red-500/20"
      >
        <AlertTriangle className="text-red-400" size={40} />
      </motion.div>

      <div className="space-y-2">
        <h2 className="text-2xl font-bold text-zinc-50">Something went wrong</h2>
        <p className="text-zinc-400 text-sm max-w-sm">
          An unexpected error occurred. You can try resetting, or refresh the page.
        </p>
      </div>

      <pre className="text-red-400 bg-zinc-900 border border-zinc-800 rounded-xl p-4 text-xs text-left max-w-lg w-full overflow-auto font-mono">
        {error.message}
      </pre>

      <Button variant="outline" onClick={resetErrorBoundary}>
        <RotateCcw size={14} />
        Try again
      </Button>
    </motion.div>
  )
}
