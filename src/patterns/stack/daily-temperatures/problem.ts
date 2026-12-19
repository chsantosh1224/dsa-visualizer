import type { Problem } from '../../../engine/types'
import { code } from './code.py'
import { trace } from './tracer'

export const dailyTemperatures: Problem = {
  id: 'daily-temperatures',
  title: 'Daily Temperatures (LeetCode 739)',
  description: 'For each day, find how many days you wait for a warmer temperature (0 if never). Uses a monotonic stack.',
  code,
  inputSchema: [{ name: 'temps', label: 'Temperatures', type: 'numberArray', placeholder: '73, 74, 75, 71, 69, 72, 76, 73', integer: true }],
  defaultInput: { temps: [73, 74, 75, 71, 69, 72, 76, 73] },
  trace,
}
