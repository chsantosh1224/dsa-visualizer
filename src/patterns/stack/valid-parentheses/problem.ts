import type { Problem } from '../../../engine/types'
import { code } from './code.py'
import { trace, validateBrackets } from './tracer'

export const validParentheses: Problem = {
  id: 'valid-parentheses',
  title: 'Valid Parentheses (LeetCode 20)',
  description: 'Decide whether every bracket is closed by the same kind of bracket, in the correct order.',
  code,
  inputSchema: [{ name: 's', label: 'Brackets', type: 'string', placeholder: '([]{})', validate: validateBrackets }],
  defaultInput: { s: '{[()()]}(]' },
  trace,
}
