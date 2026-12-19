import { describe, expect, it } from 'vitest'
import { expectValidFrames, randInt, rng } from '../../testUtils'
import { unique } from '../shared'
import { code } from './code.py'
import { trace } from './tracer'

const key = (xs: number[]) => JSON.stringify([...xs].sort((a, b) => a - b))
function brute(nums: number[]) {
  const u = unique(nums)
  const out: string[] = []
  for (let m = 0; m < 1 << u.length; m++) out.push(key(u.filter((_, b) => m & (1 << b))))
  return out.sort()
}
const run = (nums: number[]) => {
  const f = trace({ nums })
  expectValidFrames(f, code)
  return JSON.parse(f.at(-1)!.result!) as number[][]
}

describe('backtracking subsets', () => {
  it('solves the classic example in backtracking order', () =>
    expect(run([1, 2, 3])).toEqual([[], [1], [1, 2], [1, 2, 3], [1, 3], [2], [2, 3], [3]]))
  it('matches a bitmask reference on random inputs', () => {
    const rand = rng(71)
    for (let t = 0; t < 100; t++) {
      const nums = Array.from({ length: randInt(rand, 0, 5) }, () => randInt(rand, -9, 9))
      expect(run(nums).map(key).sort()).toEqual(brute(nums))
    }
  })
  it('handles empty input', () => expect(run([])).toEqual([[]]))
})
