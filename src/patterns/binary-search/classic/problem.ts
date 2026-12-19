import type { Problem } from '../../../engine/types'
import { code } from './code.py'
import { trace } from './tracer'

export const classicBinarySearch: Problem = {
  id: 'classic',
  title: 'Binary Search (LeetCode 704)',
  description: 'Return the index of the target in a sorted array, or -1 if it is not there.',
  code,
  inputSchema: [
    { name: 'nums', label: 'Array (we sort it for you)', type: 'numberArray', placeholder: '1, 3, 5, 7, 9' },
    { name: 'target', label: 'Target', type: 'number', placeholder: '7' },
  ],
  defaultInput: { nums: [2, 5, 8, 12, 16, 23, 38, 56, 72, 91], target: 23 },
  trace,
}
