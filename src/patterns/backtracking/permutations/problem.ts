import type { Problem } from '../../../engine/types'
import { code } from './code.py'
import { trace } from './tracer'

export const permutations: Problem = {
  id: 'permutations',
  title: 'Permutations (LeetCode 46)',
  description: 'List every ordering of distinct numbers. Fill positions one at a time, and undo each choice to try the next.',
  code,
  inputSchema: [{ name: 'nums', label: 'Numbers (up to 4, duplicates removed)', type: 'numberArray', placeholder: '1, 2, 3', maxLength: 4 }],
  defaultInput: { nums: [1, 2, 3] },
  trace,
}
