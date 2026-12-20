import { motion } from 'framer-motion'
import { useEffect, useRef } from 'react'
import type { CallTreeStructure, MarkStyle } from '../engine/types'
import { CELL_CLASSES, LABEL_CLASS, pickStyle } from './styles'

type Props = { structure: CallTreeStructure; animSeconds: number }

const SLOT = 36 // px per leaf
const LEVEL = 52 // px per depth level
const NODE = 28 // node diameter
const SMALL = 18 // pruned dead ends

// Returned calls are neutral grey here (not the shared teal 'visited'), so green only ever means a solution.
const NODE_CLASSES: typeof CELL_CLASSES = {
  ...CELL_CLASSES,
  visited: 'bg-slate-100 border-slate-400 text-slate-600 dark:bg-slate-700 dark:border-slate-500 dark:text-slate-200',
}

export default function CallTreeView({ structure: s, animSeconds }: Props) {
  const scroller = useRef<HTMLDivElement>(null)
  const marks = new Map<string, MarkStyle[]>()
  for (const m of s.marks) marks.set(m.id, [...(marks.get(m.id) ?? []), m.style])
  const byId = new Map(s.nodes.map((n) => [n.id, n]))
  const cx = (x: number) => x * SLOT
  const cy = (d: number) => d * LEVEL + NODE / 2 + 4
  const width = Math.ceil(s.slots * SLOT)
  const height = s.levels * LEVEL
  const active = s.marks.find((m) => m.style === 'active')
  const activeX = active ? byId.get(active.id)?.x : undefined

  // Keep the current call in view on wide trees.
  useEffect(() => {
    const el = scroller.current
    if (!el || activeX === undefined || el.scrollWidth <= el.clientWidth) return
    const target = cx(activeX) - el.clientWidth / 2
    if (Math.abs(el.scrollLeft - target) > el.clientWidth / 3) el.scrollTo({ left: target, behavior: 'smooth' })
  }, [activeX])

  const live = (id: string) => (marks.get(id) ?? []).some((m) => m === 'active' || m === 'window')

  return (
    <div>
      <div className={LABEL_CLASS}>{s.label}</div>
      <div className="mb-1 flex flex-wrap gap-x-3 text-[0.7rem] text-slate-500">
        <span><span className="text-amber-500">◯</span> current call</span>
        <span><span className="text-blue-500">●</span> waiting on the call stack</span>
        <span><span className="text-slate-400">●</span> returned</span>
        <span><span className="text-green-600">●</span> solution</span>
        <span><span className="text-slate-400 line-through">0</span> pruned (attacked, no call made)</span>
        <span><span className="text-amber-500">↩</span> choice being undone (pop)</span>
      </div>
      <div ref={scroller} className="overflow-x-auto pb-1">
        <div className="relative mx-auto" style={{ width, height }}>
          <svg width={width} height={height} className="absolute inset-0" aria-hidden>
            {s.nodes.map((n) => {
              const p = n.parent === null ? undefined : byId.get(n.parent)
              if (!p) return null
              const hot = live(n.id)
              const undo = (marks.get(n.id) ?? []).includes('compare')
              return (
                <line
                  key={n.id}
                  x1={cx(p.x)}
                  y1={cy(p.depth) + NODE / 2}
                  x2={cx(n.x)}
                  y2={cy(n.depth) - ((marks.get(n.id) ?? []).includes('eliminated') ? SMALL : NODE) / 2}
                  className={undo ? 'stroke-amber-500' : hot ? 'stroke-sky-500' : 'stroke-slate-300 dark:stroke-slate-600'}
                  strokeWidth={hot || undo ? 2.5 : 1.5}
                  strokeDasharray={undo ? '5 3' : (marks.get(n.id) ?? []).includes('eliminated') ? '3 3' : undefined}
                />
              )
            })}
          </svg>
          {s.nodes.map((n) => {
            const ms = marks.get(n.id) ?? []
            const current = ms.includes('active')
            const st = pickStyle(ms.filter((m) => m !== 'active').length ? ms.filter((m) => m !== 'active') : ['window'])
            const pruned = st === 'eliminated'
            const size = pruned ? SMALL : NODE
            return (
              <motion.div
                key={n.id}
                data-testid={`${s.id}-node-${n.id}`}
                data-style={current ? 'active' : st}
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: animSeconds }}
                className={`absolute flex items-center justify-center rounded-full border-2 font-mono font-semibold ${pruned ? 'text-[0.6rem]' : 'text-xs'} ${NODE_CLASSES[st]} ${pruned ? 'line-through' : ''} ${current ? 'ring-4 ring-amber-400 dark:ring-amber-500' : ''}`}
                style={{ left: cx(n.x) - size / 2, top: cy(n.depth) - size / 2, width: size, height: size }}
              >
                {n.label}
                {ms.includes('compare') && (
                  <span
                    data-testid={`${s.id}-undo`}
                    className="absolute -top-2 -right-3 rounded-full bg-amber-400 px-1 text-[0.65rem] leading-4 text-slate-900"
                  >
                    ↩
                  </span>
                )}
              </motion.div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
