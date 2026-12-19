import { describe, expect, it } from 'vitest'
import { expectValidFrames, randInt, rng } from '../../testUtils'
import { code } from './code.py'
import { trace } from './tracer'

const run = (nums: number[]) => {
  const f = trace({ nums })
  expectValidFrames(f, code)
  return f
}

describe('remove duplicates (slow/fast pointers)', () => {
  it('solves the classic example and leaves the unique prefix', () => {
    const f = run([0, 0, 1, 1, 1, 2, 2, 3, 3, 4])
    expect(f.at(-1)!.result).toBe('5')
    const s = f.at(-1)!.structures[0]
    expect(s.kind === 'array' && s.values.slice(0, 5)).toEqual([0, 1, 2, 3, 4])
  })
  it('matches brute force on random inputs', () => {
    const rand = rng(5)
    for (let t = 0; t < 200; t++) {
      const nums = Array.from({ length: randInt(rand, 0, 20) }, () => randInt(rand, -5, 5))
      expect(run(nums).at(-1)!.result).toBe(String(new Set(nums).size))
    }
  })
  it('handles edge cases', () => {
    expect(run([]).at(-1)!.result).toBe('0')
    expect(run([7]).at(-1)!.result).toBe('1')
    expect(run([2, 2, 2]).at(-1)!.result).toBe('1')
  })
})
