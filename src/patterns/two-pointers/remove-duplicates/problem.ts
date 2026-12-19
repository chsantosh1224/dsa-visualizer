import type { Problem } from '../../../engine/types'
import { code } from './code.py'
import { trace } from './tracer'

export const removeDuplicates: Problem = {
  id: 'remove-duplicates',
  title: 'Remove Duplicates from Sorted Array (LeetCode 26)',
  description: 'Remove duplicates in place so each value appears once, and return how many values are left. Uses a slow and a fast pointer.',
  code,
  inputSchema: [{ name: 'nums', label: 'Array (we sort it for you)', type: 'numberArray', placeholder: '0, 0, 1, 1, 1, 2, 2, 3' }],
  defaultInput: { nums: [0, 0, 1, 1, 1, 2, 2, 3, 3, 4] },
  trace,
}
