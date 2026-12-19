import type { Problem } from '../../../engine/types'
import { code } from './code.py'
import { trace } from './tracer'

export const longestSubstring: Problem = {
  id: 'longest-substring',
  title: 'Longest Substring Without Repeating Characters (LeetCode 3)',
  description: 'Find the length of the longest run of characters in a string with no character repeated.',
  code,
  inputSchema: [{ name: 's', label: 'String', type: 'string', placeholder: 'abcabcbb' }],
  defaultInput: { s: 'abcabcbb' },
  trace,
}
