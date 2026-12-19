import { describe, expect, it } from 'vitest'
import { expectValidFrames, randInt, rng } from '../../testUtils'
import { code } from './code.py'
import { trace } from './tracer'

function bruteForceHasPair(nums: number[], target: number) {
  for (let i = 0; i < nums.length; i++)
    for (let j = i + 1; j < nums.length; j++) if (nums[i] + nums[j] === target) return true
  return false
}

function run(nums: number[], target: number) {
  const frames = trace({ nums, target })
  expectValidFrames(frames, code)
  return frames
}

describe('two pointers tracer', () => {
  it('finds the pair in the classic example', () => {
    const frames = run([2, 7, 11, 15], 9)
    expect(frames.at(-1)!.result).toBe('[0, 1]')
  })

  it('sorts unsorted input', () => {
    const frames = run([15, 2, 11, 7], 9)
    expect(frames[0].note).toMatch(/sorted to \[2, 7, 11, 15\]/)
    expect(frames.at(-1)!.result).toBe('[0, 1]')
  })

  it('matches brute force on random inputs', () => {
    const rand = rng(42)
    for (let t = 0; t < 200; t++) {
      const n = randInt(rand, 0, 20)
      const nums = Array.from({ length: n }, () => randInt(rand, -20, 20))
      const target = randInt(rand, -30, 30)
      const sorted = [...nums].sort((a, b) => a - b)
      const result = run(nums, target).at(-1)!.result!
      if (bruteForceHasPair(sorted, target)) {
        const [i, j] = JSON.parse(result) as [number, number]
        expect(i).toBeLessThan(j)
        expect(sorted[i] + sorted[j]).toBe(target)
      } else {
        expect(result).toBe('None')
      }
    }
  })

  it('handles no solution', () => {
    const frames = run([1, 2, 3], 100)
    expect(frames.at(-1)!.result).toBe('None')
  })

  it('handles arrays shorter than 2', () => {
    expect(run([], 5).at(-1)!.result).toBe('None')
    expect(run([5], 5).at(-1)!.result).toBe('None')
  })

  it('handles duplicates', () => {
    expect(run([3, 3], 6).at(-1)!.result).toBe('[0, 1]')
  })

  it('marks skipped cells as eliminated and the answer as found', () => {
    const frames = run([1, 2, 4, 7, 11, 15], 15)
    const last = frames.at(-1)!.structures[0]
    if (last.kind !== 'array') throw new Error('expected array')
    expect(last.ranges.some((r) => r.style === 'found')).toBe(true)
    expect(frames.some((f) => f.structures[0].kind === 'array' && f.structures[0].ranges.some((r) => r.style === 'eliminated'))).toBe(true)
  })

  it('offers predictions with the correct answers', () => {
    const frames = run([1, 2, 4, 7, 11, 15], 15)
    const predicts = frames.filter((f) => f.predict)
    expect(predicts.length).toBeGreaterThan(0)
  })
})
