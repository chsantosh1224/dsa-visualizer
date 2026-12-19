import type { Problem } from '../../../engine/types'
import { MAX_NODES } from '../shared'
import { code } from './code.py'
import { trace } from './tracer'

export const middle: Problem = {
  id: 'middle',
  title: 'Middle of the Linked List (LeetCode 876)',
  description: 'Return the middle node of a linked list in one pass: fast moves two steps for each step of slow.',
  code,
  inputSchema: [{ name: 'values', label: 'Node values', type: 'numberArray', placeholder: '1, 2, 3, 4, 5', maxLength: MAX_NODES }],
  defaultInput: { values: [1, 2, 3, 4, 5, 6, 7] },
  trace,
}
