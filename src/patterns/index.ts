import type { Pattern } from '../engine/types'
import { backtracking } from './backtracking'
import { bfs } from './bfs'
import { binarySearch } from './binary-search'
import { dfs } from './dfs'
import { dp } from './dp'
import { hashing } from './hashing'
import { heap } from './heap'
import { linkedList } from './linked-list'
import { slidingWindow } from './sliding-window'
import { stack } from './stack'
import { twoPointers } from './two-pointers'

/** In a sensible learning order. */
export const patterns: Pattern[] = [
  hashing,
  twoPointers,
  slidingWindow,
  binarySearch,
  stack,
  linkedList,
  heap,
  bfs,
  dfs,
  backtracking,
  dp,
]

/** Placeholder cards on Home. Empty for now: every planned pattern is built. */
export const comingSoon: string[] = []

export function getPattern(id: string | undefined): Pattern | undefined {
  return patterns.find((p) => p.id === id)
}

/** Key used for per-problem progress. */
export function problemKey(patternId: string, problemId: string) {
  return `${patternId}/${problemId}`
}
