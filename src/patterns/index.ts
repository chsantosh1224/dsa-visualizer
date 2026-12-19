import type { Pattern } from '../engine/types'
import { binarySearch } from './binary-search'
import { slidingWindow } from './sliding-window'
import { twoPointers } from './two-pointers'

export const patterns: Pattern[] = [twoPointers, slidingWindow, binarySearch]

export const comingSoon = ['Hashing', 'Stack', 'Linked List (fast/slow)', 'Heap', 'Dynamic Programming']

export function getPattern(id: string | undefined): Pattern | undefined {
  return patterns.find((p) => p.id === id)
}

/** Key used for per-problem progress. */
export function problemKey(patternId: string, problemId: string) {
  return `${patternId}/${problemId}`
}
