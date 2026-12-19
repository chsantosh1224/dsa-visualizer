import { describe, expect, it } from 'vitest'
import { expectValidFrames, randInt, rng } from '../../testUtils'
import { code } from './code.py'
import { trace } from './tracer'

const brute = (nums: number[], k: number) => {
  if (k <= 0 || k > nums.length) return 'None'
  let best = -Infinity
  for (let i = 0; i + k <= nums.length; i++) best = Math.max(best, nums.slice(i, i + k).reduce((a, b) => a + b, 0))
  return String(best)
}
const run = (nums: number[], k: number) => {
  const f = trace({ nums, k })
  expectValidFrames(f, code)
  return f.at(-1)!.result
}

describe('max sum of a window of size k', () => {
  it('solves an example', () => expect(run([2, 1, 5, 1, 3, 2], 3)).toBe('9'))
  it('matches brute force on random inputs', () => {
    const rand = rng(3)
    for (let t = 0; t < 200; t++) {
      const nums = Array.from({ length: randInt(rand, 0, 20) }, () => randInt(rand, -10, 10))
      const k = randInt(rand, -1, 22)
      expect(run(nums, k)).toBe(brute(nums, k))
    }
  })
  it('handles edge cases', () => {
    expect(run([], 1)).toBe('None')
    expect(run([4], 1)).toBe('4')
    expect(run([1, 2], 0)).toBe('None')
    expect(run([1, 2, 3], 3)).toBe('6')
  })
})
