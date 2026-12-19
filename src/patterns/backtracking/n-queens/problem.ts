import type { Problem } from '../../../engine/types'
import { code } from './code.py'
import { trace } from './tracer'

export const nQueens: Problem = {
  id: 'n-queens',
  title: 'N-Queens II (LeetCode 52)',
  description: 'Count the ways to place n queens on an n×n board so that none attack each other.',
  code,
  inputSchema: [{ name: 'n', label: 'n (board size, 1–5)', type: 'number', placeholder: '4', integer: true, min: 1, max: 5 }],
  defaultInput: { n: 4 },
  trace,
}
