import { MAX_INPUT_LENGTH, type InputField } from '../engine/types'

export const MAX_ABS_NUMBER = 999

export type ParseResult =
  | { ok: true; values: Record<string, unknown> }
  | { ok: false; errors: Record<string, string> }

function parseNumber(text: string): number | null {
  const t = text.trim()
  if (t === '' || !/^-?\d+(\.\d+)?$/.test(t)) return null
  return Number(t)
}

function checkRange(n: number) {
  return Math.abs(n) <= MAX_ABS_NUMBER
}

/** Validate raw form text against a pattern's input schema. */
export function parseInput(fields: InputField[], raw: Record<string, string>): ParseResult {
  const values: Record<string, unknown> = {}
  const errors: Record<string, string> = {}

  for (const f of fields) {
    const text = raw[f.name] ?? ''
    const max = f.maxLength ?? MAX_INPUT_LENGTH
    if (f.type === 'numberArray') {
      const parts = text.split(/[\s,]+/).filter((p) => p !== '')
      const nums = parts.map(parseNumber)
      const bad = parts.find((_, i) => nums[i] === null)
      if (bad !== undefined) errors[f.name] = `"${bad}" isn't a number. Use numbers separated by commas, like 2, 7, 11.`
      else if (parts.length > max) errors[f.name] = `Keep it to ${max} numbers or fewer (you have ${parts.length}) so the animation stays readable.`
      else if (!nums.every((n) => checkRange(n!))) errors[f.name] = `Numbers must be between -${MAX_ABS_NUMBER} and ${MAX_ABS_NUMBER}.`
      else values[f.name] = nums as number[]
    } else if (f.type === 'number') {
      const n = parseNumber(text)
      if (n === null) errors[f.name] = 'Enter a single number, like 9.'
      else if (!checkRange(n)) errors[f.name] = `Use a number between -${MAX_ABS_NUMBER} and ${MAX_ABS_NUMBER}.`
      else values[f.name] = n
    } else {
      if (text.length > max) errors[f.name] = `Keep it to ${max} characters or fewer (you have ${text.length}).`
      else values[f.name] = text
    }
  }

  return Object.keys(errors).length > 0 ? { ok: false, errors } : { ok: true, values }
}

/** Turn a typed input value back into form text. */
export function formatInput(fields: InputField[], input: Record<string, unknown>): Record<string, string> {
  const out: Record<string, string> = {}
  for (const f of fields) {
    const v = input[f.name]
    out[f.name] = Array.isArray(v) ? v.join(', ') : v === undefined || v === null ? '' : String(v)
  }
  return out
}
