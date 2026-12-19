import type { Problem } from '../../../engine/types'
import { code } from './code.py'
import { trace } from './tracer'

export const container: Problem = {
  id: 'container',
  title: 'Container With Most Water (LeetCode 11)',
  description: 'Each number is a line height. Choose two lines that hold the most water between them.',
  code,
  inputSchema: [
    { name: 'height', label: 'Heights', type: 'numberArray', placeholder: '1, 8, 6, 2, 5, 4, 8, 3, 7', min: 0, integer: true },
  ],
  defaultInput: { height: [1, 8, 6, 2, 5, 4, 8, 3, 7] },
  trace,
}
