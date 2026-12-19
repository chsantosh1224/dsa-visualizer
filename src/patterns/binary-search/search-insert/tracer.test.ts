import { describe, expect, it } from 'vitest'
import { expectValidFrames, randInt, rng } from '../../testUtils'
import { code } from './code.py'
import { trace } from './tracer'

const run = (nums: number[], target: number) => {
  const f = trace({ nums, target })
  expectValidFrames(f, code)
  return f.at(-1)!.result
}

describe('search insert position', () => {
  it('solves the classic examples', () => {
    expect(run([1, 3, 5, 6], 5)).toBe('2')
    expect(run([1, 3, 5, 6], 2)).toBe('1')
    expect(run([1, 3, 5, 6], 7)).toBe('4')
    expect(run([1, 3, 5, 6], 0)).toBe('0')
  })
  it('matches brute force on random inputs', () => {
    const rand = rng(8)
    for (let t = 0; t < 200; t++) {
      const nums = Array.from({ length: randInt(rand, 0, 20) }, () => randInt(rand, -10, 10))
      const target = randInt(rand, -12, 12)
      const sorted = [...nums].sort((a, b) => a - b)
      const expected = sorted.findIndex((v) => v >= target)
      expect(run(nums, target)).toBe(String(expected === -1 ? sorted.length : expected))
    }
  })
  it('handles an empty array', () => expect(run([], 5)).toBe('0'))
})
