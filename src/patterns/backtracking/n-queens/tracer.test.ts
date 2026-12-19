import { describe, expect, it } from 'vitest'
import { expectValidFrames } from '../../testUtils'
import { code } from './code.py'
import { trace } from './tracer'

/** Reference: try every permutation of columns and check the diagonals. */
function brute(n: number) {
  let count = 0
  const perm = (rest: number[], placed: number[]) => {
    if (rest.length === 0) {
      const ok = placed.every((c, r) => placed.every((c2, r2) => r === r2 || Math.abs(r - r2) !== Math.abs(c - c2)))
      if (ok) count++
      return
    }
    rest.forEach((c, k) => perm([...rest.slice(0, k), ...rest.slice(k + 1)], [...placed, c]))
  }
  perm([...Array(n).keys()], [])
  return String(count)
}

describe('backtracking n-queens', () => {
  for (const n of [1, 2, 3, 4, 5]) {
    it(`counts solutions for n = ${n}`, () => {
      const f = trace({ n })
      expectValidFrames(f, code)
      expect(f.at(-1)!.result).toBe(brute(n))
    })
  }
  it('asks about attacked, safe and dead-end squares for n = 4', () => {
    expect(trace({ n: 4 }).filter((f) => f.predict).length).toBe(3)
  })
})
