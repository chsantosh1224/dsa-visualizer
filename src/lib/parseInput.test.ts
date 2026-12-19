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

describe('parseInput: new field types', () => {
  it('parses a level-order tree with nulls', () => {
    const f: InputField[] = [{ name: 't', label: 'T', type: 'nullableNumberArray' }]
    expect(parseInput(f, { t: '[3, 9, 20, null, None, 15, 7]' })).toEqual({
      ok: true,
      values: { t: [3, 9, 20, null, null, 15, 7] },
    })
    expect(parseInput(f, { t: 'null, 1' }).ok).toBe(false)
  })

  it('parses grids and checks shape and characters', () => {
    const f: InputField[] = [{ name: 'g', label: 'G', type: 'grid', allowedChars: '01' }]
    expect(parseInput(f, { g: '1 1 0\n0 1 0' })).toEqual({
      ok: true,
      values: { g: [['1', '1', '0'], ['0', '1', '0']] },
    })
    expect(parseInput(f, { g: '110\n01' }).ok).toBe(false)
    expect(parseInput(f, { g: '1x0' }).ok).toBe(false)
    expect(parseInput(f, { g: Array(9).fill('1').join('\n') }).ok).toBe(false)
    expect(formatInput(f, { g: [['1', '0'], ['0', '1']] })).toEqual({ g: '10\n01' })
  })

  it('applies min, max, integer and custom checks', () => {
    const f: InputField[] = [
      { name: 'n', label: 'N', type: 'number', min: 1, max: 5, integer: true },
      { name: 'a', label: 'A', type: 'numberArray', min: 1, validate: (v) => ((v as number[]).length ? null : 'empty!') },
    ]
    expect(parseInput(f, { n: '3', a: '1 2' }).ok).toBe(true)
    const r = parseInput(f, { n: '2.5', a: '' })
    expect(r.ok).toBe(false)
    if (!r.ok) {
      expect(r.errors.n).toMatch(/whole/)
      expect(r.errors.a).toBe('empty!')
    }
    expect(parseInput(f, { n: '9', a: '0' }).ok).toBe(false)
  })
})
