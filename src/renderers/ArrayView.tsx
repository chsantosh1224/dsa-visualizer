import { motion } from 'framer-motion'
import type { CSSProperties } from 'react'
import type { ArrayStructure, PointerMark, RangeMark } from '../engine/types'
import { CELL_CLASSES, CELL_STYLE_PRIORITY, pointerColor } from './styles'

type Props = { structure: ArrayStructure; animSeconds: number }

function cellStyleAt(i: number, ranges: RangeMark[]): RangeMark['style'] | 'default' {
  for (const style of CELL_STYLE_PRIORITY) {
    if (ranges.some((r) => r.style === style && i >= r.from && i <= r.to)) return style
  }
  return 'default'
}

function formatValue(v: number | string) {
  if (v === ' ') return '␣' // make spaces visible
  return typeof v === 'string' ? v : String(v)
}

export default function ArrayView({ structure: s, animSeconds }: Props) {
  const n = s.values.length
  const transition = { duration: animSeconds, ease: 'easeInOut' as const }

  // Group pointers by index so several on one cell stack instead of overlapping.
  const byIndex = new Map<number, PointerMark[]>()
  for (const p of s.pointers) {
    if (p.index < 0 || p.index >= n) continue
    byIndex.set(p.index, [...(byIndex.get(p.index) ?? []), p])
  }
  const pointerRows = Math.max(1, ...[...byIndex.values()].map((ps) => ps.length))
  const windows = s.ranges.filter((r) => r.style === 'window')

  const gridStyle: CSSProperties = {
    // Shrink cells to fit narrow screens; below 1.75rem we scroll horizontally instead.
    ['--cell' as string]: `clamp(1.75rem, calc((100vw - 4rem) / ${Math.max(n, 1)}), 3.25rem)`,
    gridTemplateColumns: `repeat(${n}, var(--cell))`,
    gridTemplateRows: `${pointerRows * 1.5 + 0.5}rem var(--cell) auto`,
  }

  return (
    <div>
      <div className="mb-1 text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
        {s.label}
      </div>
      {n === 0 ? (
        <div className="py-4 text-sm text-slate-500 italic">(empty)</div>
      ) : (
        <div className="overflow-x-auto pb-1">
          <div className="relative inline-grid gap-y-1 px-1" style={gridStyle}>
            {/* pointer arrows */}
            {[...byIndex.entries()].map(([i, ps]) => (
              <div
                key={`p-${i}`}
                className="flex flex-col-reverse items-center justify-start"
                style={{ gridRow: 1, gridColumn: i + 1 }}
              >
                {ps.map((p, k) => (
                  <motion.div
                    key={p.name}
                    layoutId={`${s.id}-ptr-${p.name}`}
                    transition={transition}
                    className="flex flex-col items-center leading-none font-semibold"
                    style={{ color: pointerColor(p), fontSize: 'max(0.7rem, calc(var(--cell) * 0.3))' }}
                  >
                    <span className="font-mono">{p.name}</span>
                    {k === 0 && <span aria-hidden>↓</span>}
                  </motion.div>
                ))}
              </div>
            ))}

            {/* window band, drawn behind the cells */}
            {windows.map((w, k) =>
              w.from <= w.to ? (
                <motion.div
                  key={`w-${k}`}
                  layoutId={`${s.id}-window-${k}`}
                  transition={transition}
                  className="-mx-0.5 -my-1 rounded-lg border-2 border-blue-500 bg-blue-500/15 dark:border-blue-400 dark:bg-blue-400/20"
                  style={{ gridRow: 2, gridColumn: `${w.from + 1} / ${w.to + 2}` }}
                />
              ) : null,
            )}

            {/* value cells */}
            {s.values.map((v, i) => {
              const style = cellStyleAt(i, s.ranges)
              return (
                <div
                  key={`v-${i}`}
                  data-testid={`${s.id}-cell-${i}`}
                  data-style={style}
                  className={`z-10 m-0.5 flex items-center justify-center rounded-md border-2 font-mono font-semibold transition-all ${CELL_CLASSES[style]}`}
                  style={{
                    gridRow: 2,
                    gridColumn: i + 1,
                    fontSize: 'calc(var(--cell) * 0.36)',
                    transitionDuration: `${animSeconds}s`,
                  }}
                >
                  {formatValue(v)}
                </div>
              )
            })}

            {/* indices */}
            {s.values.map((_, i) => (
              <div
                key={`i-${i}`}
                className="text-center font-mono text-[0.65rem] text-slate-400"
                style={{ gridRow: 3, gridColumn: i + 1 }}
              >
                {i}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
