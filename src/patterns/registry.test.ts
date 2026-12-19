import { describe, expect, it } from 'vitest'
import { formatInput, parseInput } from '../lib/parseInput'
import { patterns } from '.'
import { expectValidFrames } from './testUtils'

describe('pattern registry', () => {
  for (const pattern of patterns) {
    for (const problem of pattern.problems) {
      it(`${pattern.id}/${problem.id}: default input is valid and traces cleanly`, () => {
        const parsed = parseInput(problem.inputSchema, formatInput(problem.inputSchema, problem.defaultInput))
        expect(parsed).toEqual({ ok: true, values: problem.defaultInput })
        const frames = problem.trace(problem.defaultInput)
        expectValidFrames(frames, problem.code)
        expect(frames.some((f) => f.predict), 'has at least one prediction').toBe(true)
      })
    }
    it(`${pattern.id}: problem ids are unique`, () => {
      expect(new Set(pattern.problems.map((p) => p.id)).size).toBe(pattern.problems.length)
    })
  }
})
