import type { Pattern } from '../engine/types'
import { backtracking } from './backtracking'
import { bfs } from './bfs'
import { binarySearch } from './binary-search'
import { dfs } from './dfs'
import { slidingWindow } from './sliding-window'
import { twoPointers } from './two-pointers'

export const patterns: Pattern[] = [twoPointers, slidingWindow, binarySearch, bfs, dfs, backtracking]

export const comingSoon = ['Hashing', 'Stack', 'Linked List (fast/slow)', 'Heap', 'Dynamic Programming']

export function getPattern(id: string | undefined): Pattern | undefined {
  return patterns.find((p) => p.id === id)
}

/** Key used for per-problem progress. */
export function problemKey(patternId: string, problemId: string) {
  return `${patternId}/${problemId}`
}
