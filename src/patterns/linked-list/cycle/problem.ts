import type { Problem } from '../../../engine/types'
import { MAX_NODES } from '../shared'
import { code } from './code.py'
import { trace } from './tracer'

export const cycle: Problem = {
  id: 'cycle',
  title: 'Linked List Cycle (LeetCode 141)',
  description: "Decide whether a linked list loops back on itself, using Floyd's slow and fast pointers and O(1) memory.",
  code,
  inputSchema: [
    { name: 'values', label: 'Node values', type: 'numberArray', placeholder: '3, 2, 0, -4', maxLength: MAX_NODES },
    { name: 'pos', label: 'Tail links to (index, -1 = none)', type: 'number', placeholder: '1', integer: true, min: -1, max: MAX_NODES - 1 },
  ],
  defaultInput: { values: [3, 2, 0, -4, 7, 5, 8], pos: 2 },
  trace,
}
