import { motion } from 'framer-motion'
import type { MarkStyle, TreeNode, TreeStructure } from '../engine/types'
import { CELL_CLASSES, LABEL_CLASS, pickStyle, pointerColor } from './styles'

type Props = { structure: TreeStructure; animSeconds: number }

const X_GAP = 44 // px between in-order neighbours
const Y_GAP = 68 // px between levels
const R = 18 // node radius
const TOP = 30 // room for pointer labels above the root

type Placed = { node: TreeNode; x: number; y: number }

/** x = in-order position, y = depth. Simple, and never overlaps. */
function layout(nodes: TreeNode[], rootId: string | null): Placed[] {
  const byId = new Map(nodes.map((n) => [n.id, n]))
  const out: Placed[] = []
  let order = 0
  function walk(id: string | null, depth: number) {
    const n = id ? byId.get(id) : undefined
    if (!n) return
    walk(n.left, depth + 1)
    out.push({ node: n, x: order++ * X_GAP + R + 4, y: depth * Y_GAP + R + TOP })
    walk(n.right, depth + 1)
  }
  walk(rootId, 0)
  return out
}

export default function TreeView({ structure: s, animSeconds }: Props) {
  const placed = layout(s.nodes, s.rootId)
  const pos = new Map(placed.map((p) => [p.node.id, p]))
  const marks = new Map<string, MarkStyle[]>()
  for (const m of s.marks) marks.set(m.id, [...(marks.get(m.id) ?? []), m.style])
  const width = Math.max(...placed.map((p) => p.x), 0) + R + 4
  const height = Math.max(...placed.map((p) => p.y), 0) + R + 22

  return (
    <div>
      <div className={LABEL_CLASS}>{s.label}</div>
      {placed.length === 0 ? (
        <div className="py-2 font-mono text-sm text-slate-500">None (empty tree)</div>
      ) : (
        <div className="overflow-x-auto pb-1">
          <div className="relative" style={{ width, height }}>
            <svg width={width} height={height} className="absolute inset-0 text-slate-300 dark:text-slate-600" aria-hidden>
              {placed.flatMap((p) =>
                [p.node.left, p.node.right].map((cid) => {
                  const c = cid ? pos.get(cid) : undefined
                  return c ? (
                    <line key={`${p.node.id}-${cid}`} x1={p.x} y1={p.y} x2={c.x} y2={c.y} stroke="currentColor" strokeWidth={2} />
                  ) : null
                }),
              )}
            </svg>
            {placed.map((p) => {
              const st = pickStyle(marks.get(p.node.id) ?? [])
              const badge = s.badges?.[p.node.id]
              return (
                <div
                  key={p.node.id}
                  data-testid={`${s.id}-node-${p.node.id}`}
                  data-style={st}
                  className={`absolute flex items-center justify-center rounded-full border-2 font-mono text-sm font-semibold transition-all ${CELL_CLASSES[st]}`}
                  style={{ left: p.x - R, top: p.y - R, width: 2 * R, height: 2 * R, transitionDuration: `${animSeconds}s` }}
                >
                  {p.node.value}
                  {badge !== undefined && (
                    <span className="absolute top-full mt-0.5 rounded bg-slate-800 px-1 text-[0.65rem] leading-4 whitespace-nowrap text-white dark:bg-slate-200 dark:text-slate-900">
                      {badge}
                    </span>
                  )}
                </div>
              )
            })}
            {s.pointers.map((ptr, k) => {
              const p = pos.get(ptr.id)
              if (!p) return null
              const stacked = s.pointers.slice(0, k).filter((q) => q.id === ptr.id).length
              return (
                <motion.div
                  key={ptr.name}
                  layoutId={`${s.id}-ptr-${ptr.name}`}
                  transition={{ duration: animSeconds, ease: 'easeInOut' }}
                  className="absolute -translate-x-1/2 font-mono text-xs leading-none font-semibold"
                  style={{ left: p.x, top: p.y - R - 14 - stacked * 12, color: pointerColor(ptr) }}
                >
                  {ptr.name}↓
                </motion.div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
