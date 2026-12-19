import type { Problem } from '../../../engine/types'
import { code } from './code.py'
import { trace } from './tracer'

export const searchInsert: Problem = {
  id: 'search-insert',
  title: 'Search Insert Position (LeetCode 35)',
  description: 'Return the index of the target, or the index where it would be inserted to keep the array sorted.',
  code,
  inputSchema: [
    { name: 'nums', label: 'Array (we sort it for you)', type: 'numberArray', placeholder: '1, 3, 5, 6' },
    { name: 'target', label: 'Target', type: 'number', placeholder: '4' },
  ],
  defaultInput: { nums: [1, 3, 5, 6, 9, 12, 15], target: 10 },
  trace,
}
