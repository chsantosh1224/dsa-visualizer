import type { Problem } from '../../../engine/types'
import { code } from './code.py'
import { trace } from './tracer'

export const lastStone: Problem = {
  id: 'last-stone',
  title: 'Last Stone Weight (LeetCode 1046)',
  description: 'Repeatedly smash the two heaviest stones; the difference goes back. Return the weight of the last stone, or 0.',
  code,
  inputSchema: [{ name: 'stones', label: 'Stone weights', type: 'numberArray', placeholder: '2, 7, 4, 1, 8, 1', maxLength: 10, min: 1, integer: true }],
  defaultInput: { stones: [2, 7, 4, 1, 8, 1] },
  trace,
}
