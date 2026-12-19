import { describe, expect, it } from 'vitest'
import type { InputField } from '../engine/types'
import { formatInput, parseInput } from './parseInput'

const fields: InputField[] = [
  { name: 'nums', label: 'Array', type: 'numberArray' },
  { name: 'target', label: 'Target', type: 'number' },
]

describe('parseInput', () => {
  it('parses commas, spaces and negatives', () => {
    expect(parseInput(fields, { nums: '3, -1  4,1.5', target: '-2' })).toEqual({
      ok: true,
      values: { nums: [3, -1, 4, 1.5], target: -2 },
    })
  })

  it('allows an empty array', () => {
    expect(parseInput(fields, { nums: '  ', target: '1' })).toEqual({ ok: true, values: { nums: [], target: 1 } })
  })

  it('rejects non-numbers', () => {
    const r = parseInput(fields, { nums: '1, two', target: 'x' })
    expect(r.ok).toBe(false)
    if (!r.ok) {
      expect(r.errors.nums).toMatch(/"two"/)
      expect(r.errors.target).toBeDefined()
    }
  })

  it('rejects more than 20 elements', () => {
    const r = parseInput(fields, { nums: Array.from({ length: 21 }, (_, i) => i).join(','), target: '1' })
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.errors.nums).toMatch(/20/)
  })

  it('rejects strings over 20 characters', () => {
    const r = parseInput([{ name: 's', label: 'S', type: 'string' }], { s: 'a'.repeat(21) })
    expect(r.ok).toBe(false)
  })

  it('round-trips with formatInput', () => {
    const text = formatInput(fields, { nums: [1, 2], target: 3 })
    expect(parseInput(fields, text)).toEqual({ ok: true, values: { nums: [1, 2], target: 3 } })
  })
})
