import { describe, expect, it } from 'vitest'
import { DIRS, inBounds } from '../../shared/grid'
import { expectValidFrames, randInt, rng } from '../../testUtils'
import { code } from './code.py'
import { trace } from './tracer'

/** Reference: union-find. */
function brute(grid: string[][]) {
  const cols = grid[0].length
  const parent = new Map<number, number>()
  const find = (x: number): number => (parent.get(x) === x ? x : (parent.set(x, find(parent.get(x)!)), parent.get(x)!))
  grid.forEach((row, r) => row.forEach((v, c) => v === '1' && parent.set(r * cols + c, r * cols + c)))
  grid.forEach((row, r) =>
    row.forEach((v, c) => {
      if (v !== '1') return
      for (const [dr, dc] of DIRS) {
        const nr = r + dr
        const nc = c + dc
        if (inBounds(grid, nr, nc) && grid[nr][nc] === '1') parent.set(find(r * cols + c), find(nr * cols + nc))
      }
    }),
  )
  return String(new Set([...parent.keys()].map(find)).size)
}
const parse = (s: string) => s.split('/').map((r) => [...r])
const run = (grid: string[][]) => {
  const f = trace({ grid })
  expectValidFrames(f, code)
  return f.at(-1)!.result
}

describe('DFS number of islands', () => {
  it('solves the classic example', () => expect(run(parse('11000/11000/00100/00011'))).toBe('3'))
  it('matches union-find on random grids, including full 8×8', () => {
    const rand = rng(61)
    for (let t = 0; t < 150; t++) {
      const rows = t === 0 ? 8 : randInt(rand, 1, 8)
      const cols = t === 0 ? 8 : randInt(rand, 1, 8)
      const p = t === 0 ? 1 : rand()
      const g = Array.from({ length: rows }, () => Array.from({ length: cols }, () => (rand() < p ? '1' : '0')))
      expect(run(g)).toBe(brute(g))
    }
  })
  it('does not change the input grid', () => {
    const g = parse('10/01')
    run(g)
    expect(g).toEqual(parse('10/01'))
  })
})
