import type { Problem } from '../../../engine/types'
import { code } from './code.py'
import { trace } from './tracer'

export const subsets: Problem = {
  id: 'subsets',
  title: 'Subsets (LeetCode 78)',
  description: 'List every subset of a set of distinct numbers. Build one choice at a time, record, then undo and try the next.',
  code,
  inputSchema: [{ name: 'nums', label: 'Numbers (up to 5, duplicates removed)', type: 'numberArray', placeholder: '1, 2, 3', maxLength: 5 }],
  defaultInput: { nums: [1, 2, 3] },
  trace,
}
