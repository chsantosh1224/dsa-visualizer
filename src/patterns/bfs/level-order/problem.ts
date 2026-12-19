import type { Problem } from '../../../engine/types'
import { code } from './code.py'
import { trace } from './tracer'

export const levelOrder: Problem = {
  id: 'level-order',
  title: 'Binary Tree Level Order Traversal (LeetCode 102)',
  description: "List a binary tree's values level by level, from top to bottom and left to right.",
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
  defaultInput: { tree: [3, 9, 20, 4, null, 15, 7, null, 6] },
  trace,
}
