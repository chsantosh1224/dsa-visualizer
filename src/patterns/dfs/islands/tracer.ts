import type { Frame, GridStructure, Structure } from '../../../engine/types'
import { DIRS, DIR_NAMES, fmt, inBounds, type Cell } from '../../shared/grid'
import { CallStack } from '../../shared/callStack'
import { LINE } from './code.py'

export type IslandsInput = { grid: string[][] }

export function trace({ grid: input }: IslandsInput): Frame[] {
  const grid = input.map((row) => [...row])
  const frames: Frame[] = []
  const islandOf = new Map<string, number>() // cell -> island number (1-based)
  const stack: Cell[] = []
  const cs = new CallStack('stack', 'call stack (sink calls each have their own r, c, dr, dc; num_islands has its own r, c too)')
  cs.push('num_islands(grid)')
  let count = 0
  let scan: Cell | null = null
  const asked = { land: false, sunk: false }
  const key = ([r, c]: Cell) => `${r},${c}`

  function structures(): Structure[] {
    const marks: GridStructure['marks'] = []
    for (const [k, island] of islandOf) {
      const [r, c] = k.split(',').map(Number)
      marks.push({ r, c, style: island === count && stack.length > 0 ? 'found' : 'visited' })
    }
    if (scan) marks.push({ r: scan[0], c: scan[1], style: 'compare' })
    const top = stack[stack.length - 1]
    if (top) marks.push({ r: top[0], c: top[1], style: 'active' })
    const g: GridStructure = {
      kind: 'grid',
      id: 'grid',
      label: 'grid (1 = land, 0 = water; green = island being sunk, teal = already counted)',
      cells: grid.map((row) => [...row]),
      marks,
    }
    return [g, cs.snapshot()]
  }
  const vars = () => ({ count, r: scan ? scan[0] : null, c: scan ? scan[1] : null })

  function sink(cell: Cell, from: string | null) {
    stack.push(cell)
    cs.push(`sink(grid, ${cell[0]}, ${cell[1]})`, from ? 'line 15: sink(grid, r + dr, c + dc)' : 'line 7: sink(grid, r, c)')
    grid[cell[0]][cell[1]] = '0'
    islandOf.set(key(cell), count)
    frames.push({
      line: LINE.sinkMark,
      note: `${from ? `Moved ${from} to ${fmt(cell)}: land. ` : ''}Sink ${fmt(cell)} (set it to '0') so it is never counted again. Then try all 4 neighbours.`,
      vars: { ...vars(), sink: fmt(cell) },
      structures: structures(),
    })
    DIRS.forEach(([dr, dc], i) => {
      const n: Cell = [cell[0] + dr, cell[1] + dc]
      // Calls on water, sunk land or off-grid cells return at once (line 12); we don't draw a frame for each.
      if (inBounds(grid, n[0], n[1]) && grid[n[0]][n[1]] === '1') {
        cs.set({ dr, dc })
        sink(n, DIR_NAMES[i])
        frames.push({
          line: LINE.sinkRecurse,
          note: `Back in sink${fmt(cell)}: everything reachable going ${DIR_NAMES[i]} is sunk. Keep checking the other directions.`,
          vars: { ...vars(), sink: fmt(cell) },
          structures: structures(),
        })
      }
    })
    stack.pop()
    cs.pop()
  }

  frames.push({
    line: LINE.def,
    note: 'Count the islands: groups of 1s connected up, down, left or right. Each time we find new land, DFS sinks its whole island so it is counted once.',
    vars: {},
    structures: structures(),
  })
  cs.set({ count })
  frames.push({ line: LINE.count, note: 'count starts at 0.', vars: vars(), structures: structures() })

  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[0].length; c++) {
      scan = [r, c]
      cs.set({ r, c })
      const land = grid[r][c] === '1'
      const wasSunk = !land && islandOf.has(key(scan))
      let predict
      if (land && !asked.land) {
        asked.land = true
        predict = {
          prompt: `${fmt(scan)} is land we haven't seen before. What happens?`,
          options: ['count += 1, then sink its whole island', 'count += 1 for every land cell', 'Skip it for now'],
          answerIndex: 0,
          explanation: 'Unseen land means a new island. Count it once, then DFS sinks every connected land cell so the rest of this island is not counted again.',
        }
      } else if (wasSunk && !asked.sunk) {
        asked.sunk = true
        predict = {
          prompt: `${fmt(scan)} was land, but now holds '0'. Does count go up?`,
          options: ["No: it's part of an island already counted", 'Yes: it was land'],
          answerIndex: 0,
          explanation: 'It was sunk while DFS explored an earlier island, so it now looks like water and is skipped.',
        }
      }
      frames.push({
        line: LINE.scan,
        note: land
          ? `${fmt(scan)} is '1': new land!`
          : wasSunk
            ? predict
              ? `${fmt(scan)} holds '0'.`
              : `${fmt(scan)} is '0' now: it was sunk as part of island ${islandOf.get(key(scan))}. Skip.`
            : `${fmt(scan)} is water. Skip.`,
        vars: vars(),
        structures: structures(),
        predict,
      })
      if (!land) continue
      count++
      cs.set({ count })
      frames.push({ line: LINE.inc, note: `That's island number ${count}.`, vars: vars(), structures: structures() })
      frames.push({ line: LINE.callSink, note: `Call sink${fmt(scan)} to wipe out the whole island.`, vars: vars(), structures: structures() })
      sink(scan, null)
      frames.push({ line: LINE.callSink, note: `Island ${count} is fully sunk. Continue scanning.`, vars: vars(), structures: structures() })
    }
  }
  scan = null
  frames.push({ line: LINE.ret, note: `Scanned every cell. There ${count === 1 ? 'is 1 island' : `are ${count} islands`}.`, vars: vars(), structures: structures(), done: true, result: String(count) })
  return frames
}
