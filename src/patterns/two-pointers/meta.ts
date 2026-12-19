import type { Pattern } from '../../engine/types'
import { code } from './code.py'
import { trace } from './tracer'

export const twoPointers: Pattern = {
  id: 'two-pointers',
  title: 'Two Pointers',
  problem: 'Two Sum II (LeetCode 167)',
  summary:
    'Put one pointer at each end of a sorted array. If the sum is too small, the left pointer moves right to pick a bigger number; if it is too big, the right pointer moves left. Each move rules out a whole row of pairs, so the search takes O(n) instead of O(n²).',
  whenToUse: [
    'The input is sorted, or sorting it is cheap',
    'You are looking for a pair (or triple) that meets a condition',
    'Moving one end clearly makes the value go up or down',
  ],
  code,
  inputSchema: [
    { name: 'nums', label: 'Array (we sort it for you)', type: 'numberArray', placeholder: '2, 7, 11, 15' },
    { name: 'target', label: 'Target', type: 'number', placeholder: '9' },
  ],
  defaultInput: { nums: [1, 2, 4, 7, 11, 15], target: 15 },
  trace,
}
