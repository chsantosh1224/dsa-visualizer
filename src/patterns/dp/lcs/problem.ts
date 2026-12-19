import type { Problem } from '../../../engine/types'
import { code } from './code.py'
import { trace } from './tracer'

export const lcs: Problem = {
  id: 'lcs',
  title: 'Longest Common Subsequence (LeetCode 1143)',
  description: 'Find the length of the longest sequence of characters that appears in both strings in the same order, by filling a 2-D table.',
  code,
  inputSchema: [
    { name: 'a', label: 'String a (up to 8)', type: 'string', placeholder: 'abcde', maxLength: 8 },
    { name: 'b', label: 'String b (up to 8)', type: 'string', placeholder: 'ace', maxLength: 8 },
  ],
  defaultInput: { a: 'ABCBDAB', b: 'BDCABA' },
  trace,
}
