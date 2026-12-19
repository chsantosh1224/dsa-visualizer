import type { Problem } from '../../../engine/types'
import { code } from './code.py'
import { trace } from './tracer'

export const maxSumK: Problem = {
  id: 'max-sum-k',
  title: 'Maximum Sum Subarray of Size k',
  description: 'Find the largest sum of k consecutive numbers. The window has a fixed size, so it just slides.',
  code,
  inputSchema: [
    { name: 'nums', label: 'Array', type: 'numberArray', placeholder: '2, 1, 5, 1, 3, 2' },
    { name: 'k', label: 'k (window size)', type: 'number', placeholder: '3', integer: true, min: 0, max: 20 },
  ],
  defaultInput: { nums: [2, 1, 5, 1, 3, 2, 7, 1], k: 3 },
  trace,
}
