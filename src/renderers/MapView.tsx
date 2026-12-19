import { AnimatePresence, motion } from 'framer-motion'
import type { MapStructure } from '../engine/types'

type Props = { structure: MapStructure; animSeconds: number }

function show(v: string | number) {
  return typeof v === 'string' ? `'${v}'` : String(v)
}

export default function MapView({ structure: s, animSeconds }: Props) {
  return (
    <div>
      <div className="mb-1 text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
        {s.label}
      </div>
      {s.entries.length === 0 ? (
        <div className="py-2 font-mono text-sm text-slate-500">{'{ }'} (empty)</div>
      ) : (
        <div className="flex flex-wrap gap-1.5" data-testid={`${s.id}-map`}>
          <AnimatePresence initial={false}>
            {s.entries.map(([k, v]) => {
              const hot = k === s.highlightKey
              return (
                <motion.div
                  key={k}
                  layout
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.6 }}
                  transition={{ duration: animSeconds }}
                  className={`flex min-w-[3rem] flex-col overflow-hidden rounded-md border-2 text-center font-mono text-sm transition-colors ${
                    hot
                      ? 'border-amber-500 bg-amber-100 dark:bg-amber-500/25'
                      : 'border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-900'
                  }`}
                >
                  <span className="border-b border-inherit px-2 py-0.5 font-semibold">{show(k)}</span>
                  <span className="px-2 py-0.5 text-slate-600 dark:text-slate-300">{show(v)}</span>
                </motion.div>
              )
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  )
}
