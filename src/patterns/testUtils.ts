import { expect } from 'vitest'
import { MAX_FRAMES, type Frame } from '../engine/types'

/** Small seeded PRNG so random tests are reproducible. */
export function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function randInt(rand: () => number, lo: number, hi: number) {
  return lo + Math.floor(rand() * (hi - lo + 1))
}

/** Checks every rule of the Frame contract that applies to all patterns. */
export function expectValidFrames(frames: Frame[], code: string) {
  const lineCount = code.split('\n').length
  expect(frames.length).toBeGreaterThan(0)
  expect(frames.length).toBeLessThanOrEqual(MAX_FRAMES)
  frames.forEach((f, i) => {
    expect(f.line, `frame ${i} line`).toBeGreaterThanOrEqual(1)
    expect(f.line, `frame ${i} line`).toBeLessThanOrEqual(lineCount)
    expect(f.note.length, `frame ${i} note`).toBeGreaterThan(0)
    for (const s of f.structures) {
      if (s.kind !== 'array') continue
      for (const p of s.pointers) {
        expect(p.index, `frame ${i} pointer ${p.name}`).toBeGreaterThanOrEqual(0)
        expect(p.index, `frame ${i} pointer ${p.name}`).toBeLessThan(s.values.length)
      }
      for (const r of s.ranges) {
        expect(r.from, `frame ${i} range`).toBeGreaterThanOrEqual(0)
        expect(r.to, `frame ${i} range`).toBeLessThan(s.values.length)
      }
    }
    if (f.predict) {
      expect(f.predict.answerIndex).toBeGreaterThanOrEqual(0)
      expect(f.predict.answerIndex).toBeLessThan(f.predict.options.length)
    }
    // only the last frame is final
    expect(Boolean(f.done), `frame ${i} done`).toBe(i === frames.length - 1)
  })
  expect(frames.at(-1)!.result).toBeDefined()
}
