import { describe, expect, it } from 'vitest'
import { expectValidFrames, randInt, rng } from '../../testUtils'
import { code } from './code.py'
import { trace } from './tracer'

/** Reference: BFS over amounts (each edge = one coin). */
function brute(coins: number[], amount: number) {
  const dist = new Map([[0, 0]])
  const queue = [0]
  while (queue.length) {
    const v = queue.shift()!
    if (v === amount) return String(dist.get(v))
    for (const c of coins) if (v + c <= amount && !dist.has(v + c)) {
      dist.set(v + c, dist.get(v)! + 1)
      queue.push(v + c)
    }
  }
  return '-1'
}
const run = (coins: number[], amount: number) => {
  const f = trace({ coins, amount })
  expectValidFrames(f, code)
  return f.at(-1)!.result
}

describe('coin change', () => {
  it('solves the classic examples', () => {
    expect(run([1, 2, 5], 11)).toBe('3')
    expect(run([2], 3)).toBe('-1')
    expect(run([1], 0)).toBe('0')
    expect(run([1, 3, 4], 6)).toBe('2')
  })
  it('matches a BFS reference on random inputs', () => {
    const rand = rng(113)
    for (let t = 0; t < 200; t++) {
      const coins = Array.from({ length: randInt(rand, 1, 5) }, () => randInt(rand, 1, 12))
      const amount = randInt(rand, 0, 19)
      expect(run(coins, amount)).toBe(brute(coins, amount))
    }
  })
})
