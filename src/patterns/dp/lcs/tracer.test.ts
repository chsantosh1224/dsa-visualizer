import { describe, expect, it } from 'vitest'
import { expectValidFrames, randInt, rng } from '../../testUtils'
import { code } from './code.py'
import { trace } from './tracer'

/** Reference: plain recursion with memo on (i, j) suffixes. */
function brute(a: string, b: string) {
  const memo = new Map<string, number>()
  const go = (i: number, j: number): number => {
    if (i === a.length || j === b.length) return 0
    const k = `${i},${j}`
    if (!memo.has(k)) memo.set(k, a[i] === b[j] ? 1 + go(i + 1, j + 1) : Math.max(go(i + 1, j), go(i, j + 1)))
    return memo.get(k)!
  }
  return String(go(0, 0))
}
const run = (a: string, b: string) => {
  const f = trace({ a, b })
  expectValidFrames(f, code)
  return f
}

describe('longest common subsequence', () => {
  it('solves the classic example and spells the answer', () => {
    const f = run('abcde', 'ace')
    expect(f.at(-1)!.result).toBe('3')
    expect(f.at(-1)!.note).toContain('"ace"')
  })
  it('matches a recursive reference on random strings', () => {
    const rand = rng(127)
    for (let t = 0; t < 200; t++) {
      const s = () => Array.from({ length: randInt(rand, 0, 8) }, () => 'abcd'[randInt(rand, 0, 3)]).join('')
      const a = s()
      const b = s()
      expect(run(a, b).at(-1)!.result).toBe(brute(a, b))
    }
  })
})
