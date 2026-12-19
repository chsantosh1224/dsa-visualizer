import { describe, expect, it } from 'vitest'
import { expectValidFrames, randInt, rng } from '../../testUtils'
import { code } from './code.py'
import { trace } from './tracer'

const brute = (h: number[]) => {
  let best = 0
  for (let i = 0; i < h.length; i++) for (let j = i + 1; j < h.length; j++) best = Math.max(best, Math.min(h[i], h[j]) * (j - i))
  return best
}
const run = (height: number[]) => {
  const f = trace({ height })
  expectValidFrames(f, code)
  return f.at(-1)!.result
}

describe('container with most water', () => {
  it('solves the classic example', () => expect(run([1, 8, 6, 2, 5, 4, 8, 3, 7])).toBe('49'))
  it('matches brute force on random inputs', () => {
    const rand = rng(11)
    for (let t = 0; t < 200; t++) {
      const h = Array.from({ length: randInt(rand, 0, 20) }, () => randInt(rand, 0, 15))
      expect(run(h)).toBe(String(brute(h)))
    }
  })
  it('handles edge cases', () => {
    expect(run([])).toBe('0')
    expect(run([5])).toBe('0')
    expect(run([0, 0])).toBe('0')
    expect(run([3, 3])).toBe('3')
  })
})
