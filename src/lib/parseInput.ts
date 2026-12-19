import { MAX_GRID_SIZE, MAX_INPUT_LENGTH, type InputField } from '../engine/types'

export const MAX_ABS_NUMBER = 999

export type ParseResult =
  | { ok: true; values: Record<string, unknown> }
  | { ok: false; errors: Record<string, string> }

function parseNumber(text: string): number | null {
  const t = text.trim()
  if (t === '' || !/^-?\d+(\.\d+)?$/.test(t)) return null
  return Number(t)
}

/** Range / integer check shared by numbers and array elements. Returns an error or null. */
function checkNumber(f: InputField, n: number, what: string): string | null {
  const lo = f.min ?? -MAX_ABS_NUMBER
  const hi = f.max ?? MAX_ABS_NUMBER
  if (f.integer && !Number.isInteger(n)) return `${what} must be whole numbers.`
  if (n < lo || n > hi) return `${what} must be between ${lo} and ${hi}.`
  return null
}

function splitList(text: string) {
  return text.split(/[\s,]+/).filter((p) => p !== '' && p !== '[' && p !== ']').map((p) => p.replace(/^\[|\]$/g, ''))
}

function parseField(f: InputField, text: string): { value?: unknown; error?: string } {
  const max = f.maxLength ?? MAX_INPUT_LENGTH
  const min = f.minLength ?? 0
  const count = (n: number, unit: string) => {
    if (n > max) return `Keep it to ${max} ${unit} or fewer (you have ${n}) so the animation stays readable.`
    if (n < min) return `Enter at least ${min} ${unit}.`
    return null
  }

  switch (f.type) {
    case 'numberArray': {
      const parts = splitList(text)
      const nums = parts.map(parseNumber)
      const bad = parts.find((_, i) => nums[i] === null)
      if (bad !== undefined) return { error: `"${bad}" isn't a number. Use numbers separated by commas, like 2, 7, 11.` }
      const err = count(parts.length, 'numbers') ?? nums.map((n) => checkNumber(f, n!, 'Numbers')).find((e) => e) ?? null
      return err ? { error: err } : { value: nums as number[] }
    }
    case 'nullableNumberArray': {
      const parts = splitList(text)
      const vals = parts.map((p) => (/^(null|none)$/i.test(p) ? null : parseNumber(p)))
      const bad = parts.find((p, i) => vals[i] === null && !/^(null|none)$/i.test(p))
      if (bad !== undefined) return { error: `"${bad}" isn't a number or null. Example: 3, 9, 20, null, null, 15, 7` }
      if (vals.length > 0 && vals[0] === null) return { error: 'The first value is the root, so it cannot be null.' }
      const err =
        count(parts.length, 'values') ??
        vals.map((n) => (n === null ? null : checkNumber(f, n, 'Values'))).find((e) => e) ??
        null
      return err ? { error: err } : { value: vals }
    }
    case 'number': {
      const n = parseNumber(text)
      if (n === null) return { error: `Enter a single number, like ${f.placeholder ?? '9'}.` }
      const err = checkNumber(f, n, 'It')
      return err ? { error: err.replace('It must be whole numbers', 'Use a whole number') } : { value: n }
    }
    case 'string': {
      if (text.length > max) return { error: `Keep it to ${max} characters or fewer (you have ${text.length}).` }
      if (text.length < min) return { error: `Enter at least ${min} characters.` }
      return { value: text }
    }
    case 'grid': {
      const rows = text
        .split(/\r?\n|\//)
        .map((r) => r.replace(/[\s,]/g, ''))
        .filter((r) => r !== '')
        .map((r) => [...r])
      const maxRows = f.maxRows ?? MAX_GRID_SIZE
      const maxCols = f.maxCols ?? MAX_GRID_SIZE
      if (rows.length === 0) return { error: 'Enter at least one row.' }
      if (rows.length > maxRows) return { error: `Use at most ${maxRows} rows (you have ${rows.length}).` }
      if (rows.some((r) => r.length !== rows[0].length)) return { error: 'Every row must be the same length.' }
      if (rows[0].length > maxCols) return { error: `Use at most ${maxCols} columns (you have ${rows[0].length}).` }
      if (f.allowedChars) {
        const bad = rows.flat().find((ch) => !f.allowedChars!.includes(ch))
        if (bad !== undefined) return { error: `"${bad}" isn't allowed. Use only: ${[...f.allowedChars].join(' ')}` }
      }
      return { value: rows }
    }
  }
}

/** Validate raw form text against a problem's input schema. */
export function parseInput(fields: InputField[], raw: Record<string, string>): ParseResult {
  const values: Record<string, unknown> = {}
  const errors: Record<string, string> = {}
  for (const f of fields) {
    const { value, error } = parseField(f, raw[f.name] ?? '')
    const extra = error === undefined ? (f.validate?.(value) ?? null) : null
    if (error !== undefined) errors[f.name] = error
    else if (extra) errors[f.name] = extra
    else values[f.name] = value
  }
  return Object.keys(errors).length > 0 ? { ok: false, errors } : { ok: true, values }
}

/** Turn a typed input value back into form text. */
export function formatInput(fields: InputField[], input: Record<string, unknown>): Record<string, string> {
  const out: Record<string, string> = {}
  for (const f of fields) {
    const v = input[f.name]
    if (f.type === 'grid' && Array.isArray(v)) out[f.name] = (v as string[][]).map((r) => r.join('')).join('\n')
    else if (Array.isArray(v)) out[f.name] = v.map((x) => (x === null ? 'null' : String(x))).join(', ')
    else out[f.name] = v === undefined || v === null ? '' : String(v)
  }
  return out
}
