import { describe, expect, it } from 'vitest'
import { expectValidFrames, randInt, rng } from '../../testUtils'
import { code } from './code.py'
import { trace } from './tracer'

const run = (nums: number[], k: number) => {
  const f = trace({ nums, k })
  expectValidFrames(f, code)
  return f.at(-1)!.result
}

describe('kth largest with a min-heap', () => {
  it('solves the classic example', () => expect(run([3, 2, 1, 5, 6, 4], 2)).toBe('5'))
  it('matches sorting on random inputs', () => {
    const rand = rng(107)
    for (let t = 0; t < 200; t++) {
      const nums = Array.from({ length: randInt(rand, 1, 12) }, () => randInt(rand, -20, 20))
      const k = randInt(rand, 1, nums.length)
      expect(run(nums, k)).toBe(String([...nums].sort((a, b) => b - a)[k - 1]))
    }
  })
  it('handles invalid k', () => {
    expect(run([1, 2], 3)).toBe('None')
    expect(run([], 1)).toBe('None')
  })
})
