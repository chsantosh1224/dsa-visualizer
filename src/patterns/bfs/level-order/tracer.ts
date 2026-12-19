import type { Frame, ListStructure, Structure, TreeStructure } from '../../../engine/types'
import { buildTree, nodeMap } from '../../shared/tree'
import { LINE } from './code.py'

export type LevelOrderInput = { tree: (number | null)[] }

export const formatLevels = (levels: (number | string)[][]) => `[${levels.map((l) => `[${l.join(', ')}]`).join(', ')}]`

export function trace({ tree }: LevelOrderInput): Frame[] {
  const { rootId, nodes } = buildTree(tree)
  const byId = nodeMap(nodes)
  const frames: Frame[] = []
  const queue: string[] = []
  const done = new Set<string>()
  const result: (number | string)[][] = []
  let level: (number | string)[] = []
  let current: string | null = null
  let predicts = 0

  const val = (id: string) => byId.get(id)!.value

  function structures(extraFound: string[] = []): Structure[] {
    const t: TreeStructure = {
      kind: 'tree',
      id: 'tree',
      label: 'tree (teal = visited, blue = waiting in queue)',
      rootId,
      nodes,
      marks: [
        ...[...done].map((id) => ({ id, style: 'visited' as const })),
        ...queue.map((id) => ({ id, style: 'window' as const })),
        ...(current ? [{ id: current, style: 'active' as const }] : []),
        ...extraFound.map((id) => ({ id, style: 'found' as const })),
      ],
      pointers: current ? [{ name: 'node', id: current }] : [],
    }
    const q: ListStructure = { kind: 'list', id: 'queue', label: 'queue (front → back)', items: queue.map((id) => String(val(id))), highlight: queue.length ? [0] : [] }
    const lv: ListStructure = { kind: 'list', id: 'level', label: 'level', items: level.map(String) }
    const res: ListStructure = { kind: 'list', id: 'result', label: 'result', items: result.map((l) => `[${l.join(', ')}]`) }
    return [t, q, lv, res]
  }
  const vars = () => ({ node: current ? val(current) : null, 'len(queue)': queue.length })

  frames.push({
    line: LINE.def,
    note: 'Visit the tree level by level, top to bottom, left to right. A queue (first in, first out) makes nodes come out in exactly that order.',
    vars: {},
    structures: structures(),
  })
  if (!rootId) {
    frames.push({ line: LINE.empty, note: 'The tree is empty.', vars: {}, structures: structures() })
    frames.push({ line: LINE.retEmpty, note: 'No levels, so return [].', vars: {}, structures: structures(), done: true, result: '[]' })
    return frames
  }
  frames.push({ line: LINE.empty, note: 'The tree has a root, so carry on.', vars: {}, structures: structures() })
  queue.push(rootId)
  frames.push({ line: LINE.init, note: `Start the queue with the root, ${val(rootId)}.`, vars: vars(), structures: structures() })

  let depth = 0
  while (true) {
    if (queue.length === 0) {
      frames.push({ line: LINE.loop, note: 'The queue is empty: every node has been visited.', vars: vars(), structures: structures() })
      break
    }
    frames.push({
      line: LINE.loop,
      note: `The queue holds ${queue.length} node${queue.length > 1 ? 's' : ''}: [${queue.map(val).join(', ')}]. That is exactly level ${depth}.`,
      vars: vars(),
      structures: structures(),
    })
    level = []
    frames.push({ line: LINE.newLevel, note: `Start an empty list for level ${depth}.`, vars: vars(), structures: structures() })
    const size = queue.length
    for (let k = 0; k < size; k++) {
      const ask = predicts < 2 && queue.length >= 2 && (k > 0 || depth > 0)
      if (ask) predicts++
      frames.push({
        line: LINE.forEach,
        note: k === 0 ? `Take exactly ${size} node${size > 1 ? 's' : ''} out: the queue's length right now. Children added meanwhile wait for the next level.` : `Node ${k + 1} of ${size} on this level.`,
        vars: vars(),
        structures: structures(),
        predict: ask
          ? {
              prompt: `The queue is [${queue.map(val).join(', ')}]. Which node comes out next?`,
              options: [`${val(queue[0])} (the front)`, `${val(queue[queue.length - 1])} (the back)`],
              answerIndex: 0,
              explanation: 'A queue is first in, first out. The node that has waited longest, at the front, comes out next. That is what keeps levels in order.',
            }
          : undefined,
      })
      if (current) done.add(current)
      current = queue.shift()!
      frames.push({ line: LINE.pop, note: `Pop ${val(current)} from the front of the queue.`, vars: vars(), structures: structures() })
      level.push(val(current))
      frames.push({ line: LINE.record, note: `Add ${val(current)} to this level: [${level.join(', ')}].`, vars: vars(), structures: structures() })
      const n = byId.get(current)!
      for (const side of ['left', 'right'] as const) {
        const child = n[side]
        if (child) {
          queue.push(child)
          frames.push({
            line: side === 'left' ? LINE.pushLeft : LINE.pushRight,
            note: `${val(current)} has a ${side} child, ${val(child)}. Add it to the back of the queue for the next level.`,
            vars: vars(),
            structures: structures(),
          })
        } else {
          frames.push({ line: side === 'left' ? LINE.checkLeft : LINE.checkRight, note: `${val(current)} has no ${side} child.`, vars: vars(), structures: structures() })
        }
      }
    }
    if (current) done.add(current)
    current = null
    result.push(level)
    frames.push({ line: LINE.endLevel, note: `Level ${depth} is complete: [${level.join(', ')}].`, vars: vars(), structures: structures() })
    depth++
  }
  level = []
  frames.push({
    line: LINE.ret,
    note: `Done: ${result.length} level${result.length > 1 ? 's' : ''}, ${formatLevels(result)}.`,
    vars: vars(),
    structures: structures(),
    done: true,
    result: formatLevels(result),
  })
  return frames
}
