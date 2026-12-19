import type { LinkedListStructure, MarkStyle } from '../../engine/types'

export const MAX_NODES = 12

/** Node ids are "n<index>" so they stay stable across frames. */
export function listStructure(
  values: number[],
  opts: { cycleAt?: number; pointers?: Record<string, number | null>; marks?: [number, MarkStyle][]; label?: string } = {},
): LinkedListStructure {
  const { cycleAt = -1, pointers = {}, marks = [], label = 'linked list' } = opts
  return {
    kind: 'linkedList',
    id: 'list',
    label,
    nodes: values.map((value, i) => ({ id: `n${i}`, value })),
    cycleTo: cycleAt >= 0 && cycleAt < values.length ? `n${cycleAt}` : null,
    pointers: Object.entries(pointers)
      .filter((e): e is [string, number] => e[1] !== null)
      .map(([name, i]) => ({ name, id: `n${i}` })),
    marks: marks.map(([i, style]) => ({ id: `n${i}`, style })),
  }
}

/** Index of the node after `i`, or null for None. */
export function nextIndex(i: number, n: number, cycleAt: number): number | null {
  if (i + 1 < n) return i + 1
  return cycleAt >= 0 && cycleAt < n ? cycleAt : null
}
