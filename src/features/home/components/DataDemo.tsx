import { motion } from 'framer-motion'
import { useMockData } from '../hooks/useMockData'

const tagColor: Record<string, string> = {
  Design: 'text-violet-400',
  Data: 'text-teal-400',
  Core: 'text-fuchsia-400',
}

function SkeletonCard() {
  return (
    <div className="animate-pulse rounded-xl border border-zinc-800 bg-zinc-900 p-6 space-y-3">
      <div className="h-3 w-16 rounded bg-zinc-700" />
      <div className="h-5 w-36 rounded bg-zinc-700" />
      <div className="h-4 w-full rounded bg-zinc-800" />
      <div className="h-4 w-4/5 rounded bg-zinc-800" />
    </div>
  )
}

export function DataDemo() {
  const { data, isPending, isError, error } = useMockData()

  return (
    <section className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-2xl font-bold text-zinc-50">Live Data Demo</h2>
        <p className="text-zinc-400 text-sm">
          TanStack Query — 1.5 s simulated fetch with skeleton → data transition.
        </p>
      </div>

      {isError && (
        <p className="text-red-400 text-sm">
          Error: {error instanceof Error ? error.message : 'Unknown error'}
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {isPending
          ? Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)
          : data?.map((item, i) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  type: 'spring',
                  stiffness: 300,
                  damping: 24,
                  delay: i * 0.07,
                }}
                whileHover={{ scale: 1.03 }}
                // whileHover transition separate from entrance
                style={{ originX: 0.5, originY: 0.5 }}
                className="rounded-xl border border-zinc-800 bg-zinc-900 p-6 space-y-3 cursor-default hover:border-zinc-700 transition-colors"
              >
                <span
                  className={`text-xs font-semibold uppercase tracking-wider ${tagColor[item.tag] ?? 'text-zinc-400'}`}
                >
                  {item.tag}
                </span>
                <h3 className="text-lg font-semibold text-zinc-50">
                  {item.title}
                </h3>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  {item.description}
                </p>
              </motion.div>
            ))}
      </div>
    </section>
  )
}
