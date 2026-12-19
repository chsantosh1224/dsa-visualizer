import type { Problem } from '../../../engine/types'
import { code } from './code.py'
import { trace } from './tracer'

export const twoSum: Problem = {
  id: 'two-sum',
  title: 'Two Sum (LeetCode 1)',
  description: 'In an unsorted array, return the indices of two numbers that add up to the target, in one pass.',
  code,
  inputSchema: [
    { name: 'nums', label: 'Array', type: 'numberArray', placeholder: '2, 7, 11, 15' },
    { name: 'target', label: 'Target', type: 'number', placeholder: '9' },
  ],
  defaultInput: { nums: [3, 8, 1, 12, 6, 4], target: 10 },
  trace,
}
