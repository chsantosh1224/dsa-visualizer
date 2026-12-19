import type { Pattern } from '../../engine/types'
import { container } from './container/problem'
import { removeDuplicates } from './remove-duplicates/problem'
import { twoSumII } from './two-sum-ii/problem'

export const twoPointers: Pattern = {
  id: 'two-pointers',
  title: 'Two Pointers',
  summary:
    'Use two indices that move through the array according to a rule. From both ends inward, each move rules out a whole row of pairs; as a slow and a fast pointer, one reads while the other writes. Either way a nested O(n²) search becomes a single O(n) pass.',
  whenToUse: [
    'The input is sorted, or sorting it is cheap',
    'You are looking for a pair that meets a condition',
    'Moving one end clearly makes the value go up or down',
    'You need to compact or filter an array in place',
  ],
  problems: [twoSumII, container, removeDuplicates],
}
