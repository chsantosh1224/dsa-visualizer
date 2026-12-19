import type { Problem } from '../../../engine/types'
import { code } from './code.py'
import { trace } from './tracer'

export const twoSumII: Problem = {
  id: 'two-sum-ii',
  title: 'Two Sum II (LeetCode 167)',
  description: 'Given a sorted array and a target, return the indices of two numbers that add up to the target.',
  code,
  inputSchema: [
    { name: 'nums', label: 'Array (we sort it for you)', type: 'numberArray', placeholder: '2, 7, 11, 15' },
    { name: 'target', label: 'Target', type: 'number', placeholder: '9' },
  ],
  defaultInput: { nums: [1, 2, 4, 7, 11, 15], target: 15 },
  trace,
}
