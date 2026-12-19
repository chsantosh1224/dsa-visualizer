import { motion } from 'framer-motion'
import type { LinkedListStructure, MarkStyle } from '../engine/types'
import { CELL_CLASSES, LABEL_CLASS, pickStyle, pointerColor } from './styles'

type Props = { structure: LinkedListStructure; animSeconds: number }

const W = 44 // node width, px
const GAP = 30 // arrow length, px
const TOP = 34 // room for pointer labels
const H = 40 // node height

export default function LinkedListView({ structure: s, animSeconds }: Props) {
  const n = s.nodes.length
  const x = (i: number) => i * (W + GAP)
  const index = new Map(s.nodes.map((nd, i) => [nd.id, i]))
  const marks = new Map<string, MarkStyle[]>()
  for (const m of s.marks) marks.set(m.id, [...(marks.get(m.id) ?? []), m.style])
  const cycleIdx = s.cycleTo !== null ? index.get(s.cycleTo) : undefined
  const width = x(n) + (cycleIdx === undefined ? 50 : 0)
  const height = TOP + H + (cycleIdx === undefined ? 8 : 34)

  return (
    <div>
      <div className={LABEL_CLASS}>{s.label}</div>
      {n === 0 ? (
        <div className="py-2 font-mono text-sm text-slate-500">None (empty list)</div>
      ) : (
        <div className="overflow-x-auto pb-1">
          <div className="relative" style={{ width, height }}>
            <svg width={width} height={height} className="absolute inset-0 text-slate-400 dark:text-slate-500" aria-hidden>
              <defs>
                <marker id={`${s.id}-arrow`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M0,0 L10,5 L0,10 z" fill="currentColor" />
                </marker>
              </defs>
              {s.nodes.slice(0, -1).map((nd, i) => (
                <line
                  key={nd.id}
                  x1={x(i) + W + 2}
                  y1={TOP + H / 2}
                  x2={x(i + 1) - 3}
                  y2={TOP + H / 2}
                  stroke="currentColor"
                  strokeWidth={2}
                  markerEnd={`url(#${s.id}-arrow)`}
                />
              ))}
              {cycleIdx !== undefined && (
                <path
                  d={`M ${x(n - 1) + W / 2} ${TOP + H + 2} C ${x(n - 1) + W / 2} ${TOP + H + 30}, ${x(cycleIdx) + W / 2} ${TOP + H + 30}, ${x(cycleIdx) + W / 2} ${TOP + H + 4}`}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeDasharray="5 4"
                  markerEnd={`url(#${s.id}-arrow)`}
                />
              )}
            </svg>
            {s.nodes.map((nd, i) => {
              const st = pickStyle(marks.get(nd.id) ?? [])
              return (
                <div
                  key={nd.id}
                  data-testid={`${s.id}-node-${i}`}
                  data-style={st}
                  className={`absolute flex items-center justify-center rounded-md border-2 font-mono text-sm font-semibold transition-all ${CELL_CLASSES[st]}`}
                  style={{ left: x(i), top: TOP, width: W, height: H, transitionDuration: `${animSeconds}s` }}
                >
                  {nd.value}
                </div>
              )
            })}
            {cycleIdx === undefined && (
              <span className="absolute font-mono text-xs text-slate-500" style={{ left: x(n - 1) + W + 6, top: TOP + H / 2 - 8 }}>
                → None
              </span>
            )}
            {s.pointers.map((p, k) => {
              const i = index.get(p.id)
              if (i === undefined) return null
              const stacked = s.pointers.slice(0, k).filter((q) => q.id === p.id).length
              return (
                <motion.div
                  key={p.name}
                  layoutId={`${s.id}-ptr-${p.name}`}
                  transition={{ duration: animSeconds, ease: 'easeInOut' }}
                  className="absolute -translate-x-1/2 font-mono text-xs leading-none font-semibold"
                  style={{ left: x(i) + W / 2, top: TOP - 14 - stacked * 13, color: pointerColor(p) }}
                >
                  {p.name}↓
                </motion.div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
