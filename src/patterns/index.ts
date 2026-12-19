import type { Pattern } from '../engine/types'
import { binarySearch } from './binary-search/meta'
import { slidingWindow } from './sliding-window/meta'
import { twoPointers } from './two-pointers/meta'

export const patterns: Pattern[] = [twoPointers, slidingWindow, binarySearch]

export const comingSoon = ['Hashing', 'Stack', 'Linked List (fast/slow)', 'Trees (DFS/BFS)', 'Graphs', 'DP']

export function getPattern(id: string | undefined): Pattern | undefined {
  return patterns.find((p) => p.id === id)
}
