import { describe, expect, it } from 'vitest'
import { expectValidFrames } from '../../testUtils'
import { code } from './code.py'
import { trace } from './tracer'

/** Reference: count sequences of 1s and 2s directly. */
const brute = (n: number): number => (n < 0 ? 0 : n === 0 ? 1 : brute(n - 1) + brute(n - 2))

describe('climbing stairs', () => {
  for (let n = 1; n <= 19; n++) {
    it(`n = ${n}`, () => {
      const f = trace({ n })
      expectValidFrames(f, code)
      expect(f.at(-1)!.result).toBe(String(brute(n)))
    })
  }
})
