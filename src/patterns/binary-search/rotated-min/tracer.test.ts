import { describe, expect, it } from 'vitest'
import { expectValidFrames, randInt, rng } from '../../testUtils'
import { code } from './code.py'
import { makeRotated, trace } from './tracer'

const run = (nums: number[], rotate: number) => {
  const f = trace({ nums, rotate })
  expectValidFrames(f, code)
  return f.at(-1)!.result
}

describe('find minimum in rotated sorted array', () => {
  it('builds rotated arrays', () => expect(makeRotated([7, 0, 1, 2, 4, 5, 6, 2], 4)).toEqual([4, 5, 6, 7, 0, 1, 2]))
  it('solves the classic example', () => expect(run([0, 1, 2, 4, 5, 6, 7], 4)).toBe('0'))
  it('matches brute force on random inputs', () => {
    const rand = rng(17)
    for (let t = 0; t < 200; t++) {
      const nums = Array.from({ length: randInt(rand, 1, 20) }, () => randInt(rand, -30, 30))
      expect(run(nums, randInt(rand, 0, 25))).toBe(String(Math.min(...nums)))
    }
  })
  it('handles one element and no rotation', () => {
    expect(run([5], 3)).toBe('5')
    expect(run([1, 2, 3], 0)).toBe('1')
  })
})
