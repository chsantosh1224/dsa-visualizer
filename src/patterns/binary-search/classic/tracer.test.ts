import { describe, expect, it } from 'vitest'
import { expectValidFrames, randInt, rng } from '../../testUtils'
import { code } from './code.py'
import { trace } from './tracer'

function run(nums: number[], target: number) {
  const frames = trace({ nums, target })
  expectValidFrames(frames, code)
  return frames
}

describe('binary search tracer', () => {
  it('finds a target in the middle', () => {
    expect(run([1, 3, 5, 7, 9, 11], 7).at(-1)!.result).toBe('3')
  })

  it('matches brute force on random inputs', () => {
    const rand = rng(99)
    for (let t = 0; t < 200; t++) {
      const nums = Array.from({ length: randInt(rand, 0, 20) }, () => randInt(rand, -15, 15))
      const target = randInt(rand, -18, 18)
      const sorted = [...nums].sort((a, b) => a - b)
      const result = Number(run(nums, target).at(-1)!.result)
      if (sorted.includes(target)) expect(sorted[result]).toBe(target)
      else expect(result).toBe(-1)
    }
  })

  it('handles missing target, single element and both ends', () => {
    expect(run([1, 3, 5], 4).at(-1)!.result).toBe('-1')
    expect(run([], 4).at(-1)!.result).toBe('-1')
    expect(run([4], 4).at(-1)!.result).toBe('0')
    expect(run([4], 5).at(-1)!.result).toBe('-1')
    expect(run([1, 2, 3, 4, 5, 6, 7], 1).at(-1)!.result).toBe('0')
    expect(run([1, 2, 3, 4, 5, 6, 7], 7).at(-1)!.result).toBe('6')
  })

  it('greys out the discarded half after each comparison', () => {
    const frames = run([1, 2, 3, 4, 5, 6, 7, 8], 7)
    const moves = frames.filter((f) => f.line === 8 || f.line === 10)
    expect(moves.length).toBeGreaterThan(0)
    for (const f of moves) {
      const s = f.structures[0]
      expect(s.kind === 'array' && s.ranges.some((r) => r.style === 'eliminated')).toBe(true)
    }
  })

  it('predicts the kept half correctly', () => {
    const frames = run([1, 3, 5, 7, 9, 11, 13], 11)
    const f = frames.find((x) => x.predict)!
    expect(f.predict!.options[f.predict!.answerIndex]).toMatch(/Right/)
  })
})
