import type { Problem } from '../../../engine/types'
import { code } from './code.py'
import { trace } from './tracer'

export const climbingStairs: Problem = {
  id: 'climbing-stairs',
  title: 'Climbing Stairs (LeetCode 70)',
  description: 'Count the ways to climb n steps taking 1 or 2 steps at a time, by building each answer from smaller ones.',
  code,
  inputSchema: [{ name: 'n', label: 'n (steps, 1–19)', type: 'number', placeholder: '6', integer: true, min: 1, max: 19 }],
  defaultInput: { n: 6 },
  trace,
}
