import { AnimatePresence, motion } from 'framer-motion'
import type { CallStackStructure } from '../engine/types'
import { formatVar } from '../lib/formatVar'
import { LABEL_CLASS } from './styles'

type Props = { structure: CallStackStructure; animSeconds: number }

/** Frames drawn newest on top, like a debugger. Each frame shows its own locals. */
export default function CallStackView({ structure: s, animSeconds }: Props) {
  const top = s.frames.length - 1
  return (
    <div className="max-w-xl">
      <div className={LABEL_CLASS}>{s.label}</div>
      {s.frames.length === 0 ? (
        <div className="py-2 font-mono text-sm text-slate-500">(empty: no call running)</div>
      ) : (
        <div className="max-h-[24rem] overflow-y-auto pr-1" data-testid={`${s.id}-frames`}>
          <AnimatePresence initial={false}>
            {s.frames
              .map((f, k) => ({ f, k }))
              .reverse()
              .map(({ f, k }) => {
                const running = k === top
                const locals = Object.entries(f.locals)
                return (
                  <motion.div
                    key={f.id}
                    layout
                    data-testid={`${s.id}-frame-${k}`}
                    data-running={running}
                    initial={{ opacity: 0, y: -14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: 40 }}
                    transition={{ duration: animSeconds }}
                    className={`mb-1.5 rounded-lg border-2 px-3 py-1.5 ${
                      running
                        ? 'border-amber-400 bg-amber-50 dark:border-amber-500 dark:bg-amber-500/10'
                        : 'border-blue-300 bg-blue-50/60 dark:border-blue-500/50 dark:bg-blue-500/10'
                    }`}
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                      <span className="font-mono text-sm font-semibold">{f.call}</span>
                      <span className={`text-[0.7rem] font-medium ${running ? 'text-amber-600 dark:text-amber-400' : 'text-blue-600 dark:text-blue-300'}`}>
                        {running ? '▶ running' : `⏸ waiting at ${f.waitingAt}`}
                      </span>
                    </div>
                    <div className="mt-0.5 flex flex-wrap gap-x-3 font-mono text-xs text-slate-600 dark:text-slate-300">
                      {locals.length ? (
                        locals.map(([name, v]) => (
                          <span key={name}>
                            {name} = <span className="font-semibold">{formatVar(v)}</span>
                          </span>
                        ))
                      ) : (
                        <span className="text-slate-400">no locals shown here</span>
                      )}
                    </div>
                  </motion.div>
                )
              })}
          </AnimatePresence>
          <div className="text-center text-[0.7rem] text-slate-400">▲ newest call on top · oldest at the bottom</div>
        </div>
      )}
    </div>
  )
}
