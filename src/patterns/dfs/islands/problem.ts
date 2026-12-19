import type { Problem } from '../../../engine/types'
import { code } from './code.py'
import { trace } from './tracer'

export const islands: Problem = {
  id: 'islands',
  title: 'Number of Islands (LeetCode 200)',
  description: 'Count groups of land (1) connected up, down, left or right. Each new island is explored fully with DFS.',
  code,
  inputSchema: [
    {
      name: 'grid',
      label: 'Map',
      type: 'grid',
      allowedChars: '01',
      placeholder: '11000\n11000\n00100\n00011',
      hint: 'One row per line, 1 = land, 0 = water. Up to 8×8.',
    },
  ],
  defaultInput: { grid: ['11000', '11010', '00100', '00011', '10011'].map((r) => [...r]) },
  trace,
}
