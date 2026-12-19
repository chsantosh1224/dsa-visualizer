import { describe, expect, it } from 'vitest'
import { expectValidFrames, randInt, rng } from '../../testUtils'
import { code } from './code.py'
import { trace } from './tracer'

const run = (values: number[]) => {
  const f = trace({ values })
  expectValidFrames(f, code)
  return f.at(-1)!.result
}

describe('middle of the linked list', () => {
  it('matches index n // 2 for every length', () => {
    const rand = rng(101)
    for (let n = 0; n <= 12; n++) {
      const values = Array.from({ length: n }, () => randInt(rand, 0, 9))
      const m = Math.floor(n / 2)
      expect(run(values)).toBe(n ? `node ${m} (value ${values[m]})` : 'None')
    }
  })
})
