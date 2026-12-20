import type { VarValue } from '../engine/types'

/** Show values the way Python would print them. */
export function formatVar(v: VarValue): string {
  if (v === null) return 'None'
  if (typeof v === 'boolean') return v ? 'True' : 'False'
  if (typeof v === 'string') return `'${v}'`
  if (v === Infinity) return 'inf'
  if (v === -Infinity) return '-inf'
  return String(v)
}
