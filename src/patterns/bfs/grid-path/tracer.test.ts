import { describe, expect, it } from 'vitest'
import { DIRS, findChar, inBounds } from '../../shared/grid'
import { expectValidFrames, randInt, rng } from '../../testUtils'
import { code } from './code.py'
import { trace, validateMaze } from './tracer'

/** Reference: relax distances until nothing changes (Bellman-Ford style). */
function brute(grid: string[][]) {
  const [sr, sc] = findChar(grid, 'S')!
  const [er, ec] = findChar(grid, 'E')!
  const d = grid.map((row) => row.map(() => Infinity))
  d[sr][sc] = 0
  for (let changed = true; changed; ) {
    changed = false
    for (let r = 0; r < grid.length; r++)
      for (let c = 0; c < grid[0].length; c++) {
        if (grid[r][c] === '#') continue
        for (const [dr, dc] of DIRS) {
          const nr = r + dr
          const nc = c + dc
          if (inBounds(grid, nr, nc) && d[nr][nc] + 1 < d[r][c]) {
            d[r][c] = d[nr][nc] + 1
            changed = true
          }
        }
      }
  }
  return d[er][ec] === Infinity ? '-1' : String(d[er][ec])
}
const parse = (s: string) => s.split('/').map((r) => [...r])
const run = (grid: string[][]) => {
  const f = trace({ grid })
  expectValidFrames(f, code)
  return f.at(-1)!.result
}

describe('BFS shortest path in a grid', () => {
  it('finds a path around walls', () => expect(run(parse('S.#./..#./....' + '/#.#E'))).toBe('6'))
  it('matches a reference on random mazes', () => {
    const rand = rng(41)
    for (let t = 0; t < 150; t++) {
      const rows = randInt(rand, 1, 8)
      const cols = randInt(rand, rows === 1 ? 2 : 1, 8)
      const g: string[][] = Array.from({ length: rows }, () => Array.from({ length: cols }, () => (rand() < 0.3 ? '#' : '.')))
      const cells = rows * cols
      const s = randInt(rand, 0, cells - 1)
      let e = randInt(rand, 0, cells - 2)
      if (e >= s) e++
      g[Math.floor(s / cols)][s % cols] = 'S'
      g[Math.floor(e / cols)][e % cols] = 'E'
      expect(run(g), g.map((r) => r.join('')).join('/')).toBe(brute(g))
    }
  })
  it('handles unreachable and adjacent ends', () => {
    expect(run(parse('S#E'))).toBe('-1')
    expect(run(parse('SE'))).toBe('1')
  })
  it('validates S and E', () => {
    expect(validateMaze(parse('S..'))).toMatch(/E/)
    expect(validateMaze(parse('SSE'))).toMatch(/S/)
    expect(validateMaze(parse('S.E'))).toBeNull()
  })
})
