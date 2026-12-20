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
    const ids = new Set<string>()
    for (const s of f.structures) {
      expect(ids.has(s.id), `frame ${i} duplicate structure id ${s.id}`).toBe(false)
      ids.add(s.id)
      if (s.kind === 'array') {
        for (const p of s.pointers) {
          expect(p.index, `frame ${i} pointer ${p.name}`).toBeGreaterThanOrEqual(0)
          expect(p.index, `frame ${i} pointer ${p.name}`).toBeLessThan(s.values.length)
        }
        for (const r of s.ranges) {
          expect(r.from, `frame ${i} range`).toBeGreaterThanOrEqual(0)
          expect(r.to, `frame ${i} range`).toBeLessThan(s.values.length)
        }
      } else if (s.kind === 'grid') {
        for (const m of s.marks) {
          expect(m.r >= 0 && m.r < s.cells.length && m.c >= 0 && m.c < s.cells[m.r].length, `frame ${i} grid mark`).toBe(true)
        }
      } else if (s.kind === 'tree') {
        const nodeIds = new Set(s.nodes.map((n) => n.id))
        for (const m of s.marks) expect(nodeIds.has(m.id), `frame ${i} tree mark ${m.id}`).toBe(true)
        for (const p of s.pointers) expect(nodeIds.has(p.id), `frame ${i} tree pointer ${p.name}`).toBe(true)
      } else if (s.kind === 'callStack') {
        expect(new Set(s.frames.map((f) => f.id)).size, `frame ${i} unique stack frame ids`).toBe(s.frames.length)
        s.frames.forEach((f, k) => {
          const isTop = k === s.frames.length - 1
          expect(isTop ? f.waitingAt === null : f.waitingAt !== null, `frame ${i}: only paused callers say where they wait`).toBe(true)
        })
      } else if (s.kind === 'callTree') {
        const ids = new Set(s.nodes.map((n) => n.id))
        for (const nd of s.nodes) {
          if (nd.parent !== null) expect(ids.has(nd.parent), `frame ${i} call parent ${nd.parent}`).toBe(true)
          expect(nd.x > 0 && nd.x < s.slots && nd.depth < s.levels, `frame ${i} call node ${nd.id} in bounds`).toBe(true)
        }
        for (const m of s.marks) expect(ids.has(m.id), `frame ${i} call mark ${m.id}`).toBe(true)
        expect(s.marks.filter((m) => m.style === 'active').length, `frame ${i} one active call`).toBeLessThanOrEqual(1)
      } else if (s.kind === 'linkedList') {
        const nodeIds = new Set(s.nodes.map((n) => n.id))
        for (const m of s.marks) expect(nodeIds.has(m.id), `frame ${i} list mark ${m.id}`).toBe(true)
        for (const p of s.pointers) expect(nodeIds.has(p.id), `frame ${i} list pointer ${p.name}`).toBe(true)
        if (s.cycleTo !== null) expect(nodeIds.has(s.cycleTo), `frame ${i} cycle target`).toBe(true)
      } else if (s.kind === 'list') {
        for (const h of s.highlight ?? []) expect(h >= 0 && h < s.items.length, `frame ${i} list highlight`).toBe(true)
      }
    }
    if (f.predict) {
      expect(f.predict.answerIndex).toBeGreaterThanOrEqual(0)
      expect(f.predict.answerIndex).toBeLessThan(f.predict.options.length)
      expect(new Set(f.predict.options).size, `frame ${i} predict options unique`).toBe(f.predict.options.length)
      expect(i, 'a prediction needs a next frame to reveal').toBeLessThan(frames.length - 1)
    }
    // only the last frame is final
    expect(Boolean(f.done), `frame ${i} done`).toBe(i === frames.length - 1)
  })
  expect(frames.at(-1)!.result).toBeDefined()
}
