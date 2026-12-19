import { AnimatePresence, motion } from 'framer-motion'
import type { ListStructure } from '../engine/types'
import { LABEL_CLASS } from './styles'

type Props = { structure: ListStructure; animSeconds: number }

export default function ListView({ structure: s, animSeconds }: Props) {
  const hot = new Set(s.highlight ?? [])
  return (
    <div>
      <div className={LABEL_CLASS}>{s.label}</div>
      {s.items.length === 0 ? (
        <div className="py-1 font-mono text-sm text-slate-500">[ ] (empty)</div>
      ) : (
        <ol className="flex flex-wrap gap-1.5" data-testid={`${s.id}-list`}>
          <AnimatePresence initial={false}>
            {s.items.map((item, i) => (
              <motion.li
                // Items are keyed by position: lists here grow and shrink at the end
                // (stacks, paths) or at the front (queues), and either way reads fine.
                key={`${i}`}
                layout
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.7 }}
                transition={{ duration: animSeconds }}
                className={`rounded-md border-2 px-2 py-0.5 font-mono text-sm whitespace-nowrap transition-colors ${
                  hot.has(i)
                    ? 'border-sky-500 bg-sky-100 font-semibold dark:bg-sky-500/25'
                    : 'border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-900'
                }`}
              >
                {item}
              </motion.li>
            ))}
          </AnimatePresence>
        </ol>
      )}
    </div>
  )
}
