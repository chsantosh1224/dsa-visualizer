import { describe, expect, it } from 'vitest'
import { expectValidFrames, randInt, rng } from '../../testUtils'
import { code } from './code.py'
import { trace } from './tracer'

const brute = (t: number[]) => `[${t.map((v, i) => { const j = t.findIndex((w, k) => k > i && w > v); return j === -1 ? 0 : j - i }).join(', ')}]`
const run = (temps: number[]) => {
  const f = trace({ temps })
  expectValidFrames(f, code)
  return f.at(-1)!.result
}

describe('daily temperatures (monotonic stack)', () => {
  it('solves the classic example', () => expect(run([73, 74, 75, 71, 69, 72, 76, 73])).toBe('[1, 1, 4, 2, 1, 1, 0, 0]'))
  it('matches brute force on random inputs', () => {
    const rand = rng(97)
    for (let t = 0; t < 200; t++) {
      const temps = Array.from({ length: randInt(rand, 0, 20) }, () => randInt(rand, 30, 40))
      expect(run(temps)).toBe(brute(temps))
    }
  })
  it('handles empty input', () => expect(run([])).toBe('[]'))
})
