import type { Pattern } from '../../engine/types'
import { code } from './code.py'
import { trace } from './tracer'

export const binarySearch: Pattern = {
  id: 'binary-search',
  title: 'Binary Search',
  problem: 'Binary Search (LeetCode 704)',
  summary:
    'Look at the middle of the sorted search space. If it is too small, the target can only be to the right; if it is too big, only to the left. Each comparison halves what is left, so even a million elements take about 20 steps: O(log n).',
  whenToUse: [
    'The data is sorted (or the answer space is monotonic)',
    'One comparison tells you which side the answer is on',
    'You need better than O(n)',
  ],
  code,
  inputSchema: [
    { name: 'nums', label: 'Array (we sort it for you)', type: 'numberArray', placeholder: '1, 3, 5, 7, 9' },
    { name: 'target', label: 'Target', type: 'number', placeholder: '7' },
  ],
  defaultInput: { nums: [2, 5, 8, 12, 16, 23, 38, 56, 72, 91], target: 23 },
  trace,
}
