import { describe, expect, it } from 'vitest'
import { expectValidFrames, randInt, rng } from '../../testUtils'
import { code } from './code.py'
import { trace } from './tracer'

const brute = (nums: number[], target: number) => {
  let best = 0
  for (let i = 0; i < nums.length; i++) {
    let s = 0
    for (let j = i; j < nums.length; j++) {
      s += nums[j]
      if (s >= target) {
        if (best === 0 || j - i + 1 < best) best = j - i + 1
        break
      }
    }
  }
  return String(best)
}
const run = (nums: number[], target: number) => {
  const f = trace({ nums, target })
  expectValidFrames(f, code)
  return f.at(-1)!.result
}

describe('minimum size subarray sum', () => {
  it('solves the classic example', () => expect(run([2, 3, 1, 2, 4, 3], 7)).toBe('2'))
  it('matches brute force on random inputs', () => {
    const rand = rng(21)
    for (let t = 0; t < 200; t++) {
      const nums = Array.from({ length: randInt(rand, 0, 20) }, () => randInt(rand, 1, 9))
      const target = randInt(rand, 1, 60)
      expect(run(nums, target)).toBe(brute(nums, target))
    }
  })
  it('handles edge cases', () => {
    expect(run([], 3)).toBe('0')
    expect(run([1, 1, 1], 10)).toBe('0')
    expect(run([10], 3)).toBe('1')
  })
})
