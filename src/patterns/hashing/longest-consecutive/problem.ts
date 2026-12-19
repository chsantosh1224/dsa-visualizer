import type { Problem } from '../../../engine/types'
import { code } from './code.py'
import { trace } from './tracer'

export const longestConsecutive: Problem = {
  id: 'longest-consecutive',
  title: 'Longest Consecutive Sequence (LeetCode 128)',
  description: 'Find the length of the longest run of consecutive integers you can make from the array, in O(n) time.',
  code,
  inputSchema: [{ name: 'nums', label: 'Array', type: 'numberArray', placeholder: '100, 4, 200, 1, 3, 2' }],
  defaultInput: { nums: [100, 4, 200, 1, 3, 2, 101] },
  trace,
}
