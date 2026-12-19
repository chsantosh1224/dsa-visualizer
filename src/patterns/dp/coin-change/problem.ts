import type { Problem } from '../../../engine/types'
import { code } from './code.py'
import { trace } from './tracer'

export const coinChange: Problem = {
  id: 'coin-change',
  title: 'Coin Change (LeetCode 322)',
  description: 'Find the fewest coins that add up to the amount (-1 if impossible), solving every smaller amount first.',
  code,
  inputSchema: [
    { name: 'coins', label: 'Coins (up to 5)', type: 'numberArray', placeholder: '1, 3, 4', maxLength: 5, minLength: 1, min: 1, max: 20, integer: true },
    { name: 'amount', label: 'Amount (0–19)', type: 'number', placeholder: '6', integer: true, min: 0, max: 19 },
  ],
  defaultInput: { coins: [1, 3, 4], amount: 6 },
  trace,
}
