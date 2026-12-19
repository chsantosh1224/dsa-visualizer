import { describe, expect, it } from 'vitest'
import { expectValidFrames, randInt, rng } from '../../testUtils'
import { code } from './code.py'
import { trace } from './tracer'

function bruteForce(s: string) {
  let best = 0
  for (let i = 0; i < s.length; i++)
    for (let j = i; j < s.length; j++) {
      const sub = s.slice(i, j + 1)
      if (new Set(sub).size === sub.length) best = Math.max(best, sub.length)
    }
  return best
}

function run(s: string) {
  const frames = trace({ s })
  expectValidFrames(frames, code)
  return frames
}

describe('sliding window tracer', () => {
  it('solves the classic examples', () => {
    expect(run('abcabcbb').at(-1)!.result).toBe('3')
    expect(run('pwwkew').at(-1)!.result).toBe('3')
  })

  it('matches brute force on random inputs', () => {
    const rand = rng(7)
    for (let t = 0; t < 200; t++) {
      const alphabet = 'abcde '.slice(0, randInt(rand, 1, 6))
      const s = Array.from({ length: randInt(rand, 0, 20) }, () => alphabet[randInt(rand, 0, alphabet.length - 1)]).join('')
      expect(run(s).at(-1)!.result, JSON.stringify(s)).toBe(String(bruteForce(s)))
    }
  })

  it('handles empty, all-same and all-unique strings', () => {
    expect(run('').at(-1)!.result).toBe('0')
    expect(run('aaaa').at(-1)!.result).toBe('1')
    expect(run('abcdefghijklmnopqrst').at(-1)!.result).toBe('20')
  })

  it('updates the last_seen map and highlights duplicates', () => {
    const frames = run('abca')
    const last = frames.at(-1)!.structures.find((s) => s.kind === 'map')
    expect(last?.kind === 'map' && last.entries).toEqual([
      ['a', 3],
      ['b', 1],
      ['c', 2],
    ])
    expect(frames.some((f) => f.structures.some((s) => s.kind === 'map' && s.highlightKey === 'a'))).toBe(true)
  })

  it('predicts the left jump correctly', () => {
    const frames = run('abcabcbb')
    const predicts = frames.filter((f) => f.predict)
    expect(predicts.length).toBe(2)
    for (const f of predicts) {
      const i = frames.indexOf(f)
      const nextLeft = frames[i + 1].vars.left
      expect(f.predict!.options[f.predict!.answerIndex]).toBe(`index ${nextLeft}`)
      expect(new Set(f.predict!.options).size).toBe(f.predict!.options.length)
    }
  })
})
