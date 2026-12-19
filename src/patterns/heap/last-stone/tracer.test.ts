import { describe, expect, it } from 'vitest'
import { expectValidFrames, randInt, rng } from '../../testUtils'
import { code } from './code.py'
import { trace } from './tracer'

function brute(stones: number[]) {
  const s = [...stones]
  while (s.length > 1) {
    s.sort((a, b) => a - b)
    const y = s.pop()!
    const x = s.pop()!
    if (y !== x) s.push(y - x)
  }
  return String(s[0] ?? 0)
}
const run = (stones: number[]) => {
  const f = trace({ stones })
  expectValidFrames(f, code)
  return f.at(-1)!.result
}

describe('last stone weight (max-heap)', () => {
  it('solves the classic example', () => expect(run([2, 7, 4, 1, 8, 1])).toBe('1'))
  it('matches a sort-based simulation on random inputs', () => {
    const rand = rng(109)
    for (let t = 0; t < 200; t++) {
      const stones = Array.from({ length: randInt(rand, 0, 10) }, () => randInt(rand, 1, 20))
      expect(run(stones)).toBe(brute(stones))
    }
  })
  it('handles edge cases', () => {
    expect(run([])).toBe('0')
    expect(run([3])).toBe('3')
    expect(run([4, 4])).toBe('0')
  })
})
