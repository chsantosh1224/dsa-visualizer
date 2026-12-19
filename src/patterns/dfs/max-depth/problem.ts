import type { Problem } from '../../../engine/types'
import { code } from './code.py'
import { trace } from './tracer'

export const maxDepth: Problem = {
  id: 'max-depth',
  title: 'Maximum Depth of Binary Tree (LeetCode 104)',
  description: 'Return the number of nodes on the longest path from the root down to a leaf. Watch the call stack grow and shrink.',
  code,
  inputSchema: [
    {
      name: 'tree',
      label: 'Tree (level order, null for gaps)',
      type: 'nullableNumberArray',
      placeholder: '3, 9, 20, null, null, 15, 7',
      hint: 'LeetCode format: values row by row, null where a child is missing.',
      maxLength: 15,
    },
  ],
  defaultInput: { tree: [3, 9, 20, null, 5, 15, 7, 8] },
  trace,
}
