import { describe, expect, it } from 'vitest'
import { expectValidFrames, randInt, rng } from '../../testUtils'
import { code } from './code.py'
import { trace } from './tracer'

const run = (values: number[], pos: number) => {
  const f = trace({ values, pos })
  expectValidFrames(f, code)
  return f.at(-1)!.result
}

describe('linked list cycle (Floyd)', () => {
  it('solves the classic examples', () => {
    expect(run([3, 2, 0, -4], 1)).toBe('True')
    expect(run([1, 2], 0)).toBe('True')
    expect(run([1], -1)).toBe('False')
    expect(run([], -1)).toBe('False')
  })
  it('detects a cycle exactly when pos points into the list', () => {
    const rand = rng(103)
    for (let t = 0; t < 200; t++) {
      const n = randInt(rand, 0, 12)
      const pos = randInt(rand, -1, n - 1)
      const values = Array.from({ length: n }, () => randInt(rand, 0, 9))
      expect(run(values, pos)).toBe(n > 0 && pos >= 0 ? 'True' : 'False')
    }
  })
})
