import { describe, expect, it } from 'vitest'
import { expectValidFrames, randInt, rng } from '../../testUtils'
import { unique } from '../shared'
import { code } from './code.py'
import { trace } from './tracer'

function brute(nums: number[]): string[] {
  const u = unique(nums)
  if (u.length === 0) return ['[]']
  return u.flatMap((x, k) => brute([...u.slice(0, k), ...u.slice(k + 1)]).map((rest) => JSON.stringify([x, ...JSON.parse(rest)]))).sort()
}
const run = (nums: number[]) => {
  const f = trace({ nums })
  expectValidFrames(f, code)
  return JSON.parse(f.at(-1)!.result!) as number[][]
}

describe('backtracking permutations', () => {
  it('solves the classic example', () => expect(run([1, 2, 3])).toEqual([[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]]))
  it('matches a reference on random inputs, up to 4 numbers', () => {
    const rand = rng(81)
    for (let t = 0; t < 60; t++) {
      const nums = t === 0 ? [1, 2, 3, 4] : Array.from({ length: randInt(rand, 0, 4) }, () => randInt(rand, -9, 9))
      expect(run(nums).map((p) => JSON.stringify(p)).sort()).toEqual(brute(nums))
    }
  })
})
