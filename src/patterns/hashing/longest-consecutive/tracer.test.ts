import { describe, expect, it } from 'vitest'
import { expectValidFrames, randInt, rng } from '../../testUtils'
import { code } from './code.py'
import { trace } from './tracer'

function brute(nums: number[]) {
  const s = [...new Set(nums)].sort((a, b) => a - b)
  let best = 0
  let cur = 0
  s.forEach((v, i) => {
    cur = i > 0 && s[i - 1] === v - 1 ? cur + 1 : 1
    best = Math.max(best, cur)
  })
  return String(best)
}
const run = (nums: number[]) => {
  const f = trace({ nums })
  expectValidFrames(f, code)
  return f.at(-1)!.result
}

describe('longest consecutive sequence', () => {
  it('solves the classic example', () => expect(run([100, 4, 200, 1, 3, 2])).toBe('4'))
  it('matches a sort-based reference on random inputs', () => {
    const rand = rng(93)
    for (let t = 0; t < 200; t++) {
      const nums = Array.from({ length: randInt(rand, 0, 20) }, () => randInt(rand, -10, 10))
      expect(run(nums)).toBe(brute(nums))
    }
  })
  it('handles empty and duplicates', () => {
    expect(run([])).toBe('0')
    expect(run([1, 1, 2, 2])).toBe('2')
  })
})
