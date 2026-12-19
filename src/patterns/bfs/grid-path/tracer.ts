import type { Frame, GridStructure, ListStructure, MarkStyle, Structure } from '../../../engine/types'
import { DIRS, countChar, findChar, fmt, inBounds, type Cell } from '../../shared/grid'
import { LINE } from './code.py'

export type GridPathInput = { grid: string[][] }

export function validateMaze(value: unknown): string | null {
  const g = value as string[][]
  if (countChar(g, 'S') !== 1) return 'Put exactly one S (start) in the grid.'
  if (countChar(g, 'E') !== 1) return 'Put exactly one E (end) in the grid.'
  return null
}

export function trace({ grid }: GridPathInput): Frame[] {
  const start = findChar(grid, 'S')!
  const end = findChar(grid, 'E')!
  const key = ([r, c]: Cell) => `${r},${c}`
  const frames: Frame[] = []
  const dist = new Map<string, number>([[key(start), 0]])
  const parent = new Map<string, Cell>()
  const popped = new Set<string>()
  const queue: [Cell, number][] = []
  let current: Cell | null = null
  let currentDist: number | null = null
  let askedFifo = false

  function structures(extra: { cell: Cell; style: MarkStyle }[] = []): Structure[] {
    const cells = grid.map((row, r) =>
      row.map((v, c) => {
        const d = dist.get(`${r},${c}`)
        return v === '.' && d !== undefined ? String(d) : v
      }),
    )
    const marks: GridStructure['marks'] = []
    for (const k of popped) {
      const [r, c] = k.split(',').map(Number)
      marks.push({ r, c, style: 'visited' })
    }
    for (const [[r, c]] of queue) marks.push({ r, c, style: 'window' })
    if (current) marks.push({ r: current[0], c: current[1], style: 'active' })
    for (const { cell, style } of extra) marks.push({ r: cell[0], c: cell[1], style })
    const g: GridStructure = { kind: 'grid', id: 'grid', label: 'grid (numbers = distance from S)', cells, marks }
    const q: ListStructure = { kind: 'list', id: 'queue', label: 'queue (front → back)', items: queue.map(([cell, d]) => `${fmt(cell)} d=${d}`), highlight: queue.length ? [0] : [] }
    return [g, q]
  }
  const vars = () => ({
    r: current ? current[0] : null,
    c: current ? current[1] : null,
    dist: currentDist,
    'len(queue)': queue.length,
  })

  frames.push({
    line: LINE.def,
    note: `Find the fewest steps from S ${fmt(start)} to E ${fmt(end)}, moving up, down, left or right and never through a wall.`,
    vars: {},
    structures: structures(),
  })
  queue.push([start, 0])
  frames.push({ line: LINE.init, note: 'Put the start in the queue with distance 0.', vars: vars(), structures: structures() })
  frames.push({ line: LINE.seen, note: 'Mark it seen, so no cell is ever added to the queue twice.', vars: vars(), structures: structures() })

  while (true) {
    if (queue.length === 0) {
      frames.push({ line: LINE.loop, note: 'The queue is empty: every reachable cell has been explored and E was not among them.', vars: vars(), structures: structures() })
      break
    }
    frames.push({ line: LINE.loop, note: `${queue.length} cell${queue.length > 1 ? 's' : ''} waiting in the queue.`, vars: vars(), structures: structures() })
    if (current) popped.add(key(current))
    const [cell, d] = queue.shift()!
    current = cell
    currentDist = d
    const isEnd = key(cell) === key(end)
    frames.push({
      line: LINE.pop,
      note: `Take ${fmt(cell)} from the front. It is ${d} step${d === 1 ? '' : 's'} from S.`,
      vars: vars(),
      structures: structures(),
      predict: isEnd
        ? {
            prompt: `E just came out of the queue with distance ${d}. Could a shorter path to E still exist?`,
            options: ['No: BFS reaches cells in order of distance', 'Yes: keep searching to be sure'],
            answerIndex: 0,
            explanation: `The queue hands out every distance-0 cell, then every distance-1 cell, and so on. If a shorter path existed, E would have come out earlier. So ${d} is the answer.`,
          }
        : undefined,
    })
    if (isEnd) {
      frames.push({ line: LINE.check, note: `${fmt(cell)} is E!`, vars: vars(), structures: structures() })
      const path: Cell[] = []
      for (let p: Cell | undefined = cell; p; p = parent.get(key(p))) path.push(p)
      frames.push({
        line: LINE.ret,
        note: `Reached E in ${d} steps. The green cells show one shortest route (tracked only for this picture).`,
        vars: vars(),
        structures: structures(path.map((p) => ({ cell: p, style: 'found' }))),
        done: true,
        result: String(d),
      })
      return frames
    }
    frames.push({ line: LINE.check, note: `${fmt(cell)} isn't E. Look at its neighbours.`, vars: vars(), structures: structures() })

    const added: Cell[] = []
    const skipped: string[] = []
    for (const [dr, dc] of DIRS) {
      const n: Cell = [cell[0] + dr, cell[1] + dc]
      if (!inBounds(grid, n[0], n[1])) continue
      if (grid[n[0]][n[1]] === '#') skipped.push(`${fmt(n)} is a wall`)
      else if (dist.has(key(n))) skipped.push(`${fmt(n)} is already seen`)
      else {
        dist.set(key(n), d + 1)
        parent.set(key(n), cell)
        queue.push([n, d + 1])
        added.push(n)
      }
    }
    const skipText = skipped.length ? ` Skip: ${skipped.join(', ')}.` : ''
    const fifo = !askedFifo && added.length > 0 && queue.some(([, qd]) => qd === d) && queue.some(([, qd]) => qd === d + 1)
    if (fifo) askedFifo = true
    frames.push({
      line: added.length ? LINE.add : LINE.test,
      note: added.length
        ? `Add ${added.map(fmt).join(' and ')} to the back of the queue with distance ${d + 1}.${skipText}`
        : `No new neighbours to add.${skipText || ' It is boxed in by the edge of the grid.'}`,
      vars: vars(),
      structures: structures(added.map((a) => ({ cell: a, style: 'compare' }))),
      predict: fifo
        ? {
            prompt: `The queue now has cells at distance ${d} and at distance ${d + 1}. Which kind comes out first?`,
            options: [`All the distance-${d} cells`, `The distance-${d + 1} cells just added`, 'Whichever is closer to E'],
            answerIndex: 0,
            explanation: 'New cells join the back of the queue, so everything already waiting (the nearer ring) is processed first. BFS spreads out in rings, one distance at a time.',
          }
        : undefined,
    })
  }
  current = null
  currentDist = null
  frames.push({ line: LINE.retMissing, note: 'E cannot be reached from S, so return -1.', vars: vars(), structures: structures(), done: true, result: '-1' })
  return frames
}
