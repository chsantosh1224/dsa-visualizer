import type { Pattern } from '../../engine/types'
import { code } from './code.py'
import { trace } from './tracer'

export const slidingWindow: Pattern = {
  id: 'sliding-window',
  title: 'Sliding Window',
  problem: 'Longest Substring Without Repeating Characters (LeetCode 3)',
  summary:
    'Keep a window s[left..right] that is always valid. Grow it one character at a time on the right; when a repeat sneaks in, jump left past the earlier copy. Each character enters and leaves the window at most once, so the scan is O(n).',
  whenToUse: [
    'The answer is a contiguous subarray or substring',
    'You want the longest / shortest / best window meeting a rule',
    'Adding or removing one element updates the window cheaply',
  ],
  code,
  inputSchema: [{ name: 's', label: 'String', type: 'string', placeholder: 'abcabcbb' }],
  defaultInput: { s: 'abcabcbb' },
  trace,
}
