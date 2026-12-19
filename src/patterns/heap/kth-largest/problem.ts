import type { Problem } from '../../../engine/types'
import { code } from './code.py'
import { trace } from './tracer'

export const kthLargest: Problem = {
  id: 'kth-largest',
  title: 'Kth Largest Element in an Array (LeetCode 215)',
  description: 'Find the kth largest number by keeping a min-heap of the k largest numbers seen so far.',
  code,
  inputSchema: [
    { name: 'nums', label: 'Array', type: 'numberArray', placeholder: '3, 2, 1, 5, 6, 4', maxLength: 12, minLength: 1 },
    { name: 'k', label: 'k', type: 'number', placeholder: '2', integer: true, min: 1, max: 12 },
  ],
  defaultInput: { nums: [3, 2, 1, 5, 6, 4, 9, 7], k: 3 },
  trace,
}
