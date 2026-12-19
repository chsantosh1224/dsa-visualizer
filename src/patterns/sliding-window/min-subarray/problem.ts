import type { Problem } from '../../../engine/types'
import { code } from './code.py'
import { trace } from './tracer'

export const minSubarray: Problem = {
  id: 'min-subarray',
  title: 'Minimum Size Subarray Sum (LeetCode 209)',
  description: 'Find the length of the shortest run of positive numbers whose sum is at least the target (0 if none).',
  code,
  inputSchema: [
    { name: 'nums', label: 'Positive numbers', type: 'numberArray', placeholder: '2, 3, 1, 2, 4, 3', min: 1, integer: true },
    { name: 'target', label: 'Target', type: 'number', placeholder: '7', min: 1, integer: true },
  ],
  defaultInput: { nums: [2, 3, 1, 2, 4, 3], target: 7 },
  trace,
}
