import type { Problem } from '../../../engine/types'
import { code } from './code.py'
import { trace } from './tracer'

export const rotatedMin: Problem = {
  id: 'rotated-min',
  title: 'Find Minimum in Rotated Sorted Array (LeetCode 153)',
  description: 'A sorted array of distinct numbers was rotated. Find its smallest value in O(log n).',
  code,
  inputSchema: [
    { name: 'nums', label: 'Numbers (we sort and de-duplicate them)', type: 'numberArray', placeholder: '0, 1, 2, 4, 5, 6, 7', minLength: 1 },
    { name: 'rotate', label: 'Rotate (times)', type: 'number', placeholder: '4', integer: true, min: 0, max: 19 },
  ],
  defaultInput: { nums: [0, 1, 2, 4, 5, 6, 7, 9, 11], rotate: 3 },
  trace,
}
