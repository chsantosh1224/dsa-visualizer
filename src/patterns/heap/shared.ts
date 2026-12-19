import type { ArrayStructure, MarkStyle, TreeStructure } from '../../engine/types'

/** a belongs above b in the heap. */
export type Better = (a: number, b: number) => boolean
export type Step = (kind: 'swap' | 'stop', at: number, other: number | null) => void

export const parentOf = (i: number) => (i - 1) >> 1

/** Move h[i] up while it beats its parent. `step` is called after each swap and at the end. */
export function siftUp(h: number[], i: number, better: Better, step: Step) {
  while (i > 0) {
    const p = parentOf(i)
    if (!better(h[i], h[p])) {
      step('stop', i, p)
      return
    }
    ;[h[i], h[p]] = [h[p], h[i]]
    step('swap', p, i)
    i = p
  }
  step('stop', 0, null)
}

/** Move h[i] down while a child beats it, always swapping with the better child. */
export function siftDown(h: number[], i: number, better: Better, step: Step) {
  for (;;) {
    let c = 2 * i + 1
    if (c >= h.length) {
      step('stop', i, null)
      return
    }
    if (c + 1 < h.length && better(h[c + 1], h[c])) c++
    if (!better(h[c], h[i])) {
      step('stop', i, c)
      return
    }
    ;[h[i], h[c]] = [h[c], h[i]]
    step('swap', c, i)
    i = c
  }
}

/** The heap drawn as a tree. Node ids are positions ("h<i>"); values move between them. */
export function heapTree(h: number[], marks: [number, MarkStyle][], label: string): TreeStructure {
  return {
    kind: 'tree',
    id: 'heap-tree',
    label,
    rootId: h.length ? 'h0' : null,
    nodes: h.map((value, i) => ({
      id: `h${i}`,
      value,
      left: 2 * i + 1 < h.length ? `h${2 * i + 1}` : null,
      right: 2 * i + 2 < h.length ? `h${2 * i + 2}` : null,
    })),
    marks: marks.filter(([i]) => i < h.length).map(([i, style]) => ({ id: `h${i}`, style })),
    pointers: [],
  }
}

export function heapArray(h: number[], marks: [number, MarkStyle][]): ArrayStructure {
  return {
    kind: 'array',
    id: 'heap',
    label: 'heap as a list (children of i are at 2i+1 and 2i+2)',
    values: [...h],
    pointers: [],
    ranges: marks.filter(([i]) => i < h.length).map(([i, style]) => ({ from: i, to: i, style })),
  }
}
