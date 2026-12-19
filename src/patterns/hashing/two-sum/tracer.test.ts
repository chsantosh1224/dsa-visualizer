import { describe, expect, it } from 'vitest'
import { expectValidFrames, randInt, rng } from '../../testUtils'
import { code } from './code.py'
import { trace } from './tracer'

const hasPair = (nums: number[], t: number) => nums.some((a, i) => nums.some((b, j) => i < j && a + b === t))
const run = (nums: number[], target: number) => {
  const f = trace({ nums, target })
  expectValidFrames(f, code)
  return f.at(-1)!.result!
}

describe('hash map two sum', () => {
  it('solves the classic example', () => expect(run([2, 7, 11, 15], 9)).toBe('[0, 1]'))
  it('matches brute force on random inputs', () => {
    const rand = rng(91)
    for (let t = 0; t < 200; t++) {
      const nums = Array.from({ length: randInt(rand, 0, 20) }, () => randInt(rand, -15, 15))
      const target = randInt(rand, -20, 20)
      const r = run(nums, target)
      if (hasPair(nums, target)) {
        const [i, j] = JSON.parse(r) as number[]
        expect(i < j && nums[i] + nums[j] === target).toBe(true)
      } else expect(r).toBe('None')
    }
  })
  it('handles duplicates and edge cases', () => {
    expect(run([3, 3], 6)).toBe('[0, 1]')
    expect(run([], 1)).toBe('None')
    expect(run([5], 10)).toBe('None')
  })
})
