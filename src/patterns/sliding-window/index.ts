import type { Pattern } from '../../engine/types'
import { longestSubstring } from './longest-substring/problem'
import { maxSumK } from './max-sum-k/problem'
import { minSubarray } from './min-subarray/problem'

export const slidingWindow: Pattern = {
  id: 'sliding-window',
  title: 'Sliding Window',
  summary:
    'Keep a window over a contiguous part of the input and update it as it slides, instead of recomputing from scratch. Grow the right edge; shrink the left edge when the window breaks a rule (or keep the size fixed). Each element enters and leaves at most once, so the scan is O(n).',
  whenToUse: [
    'The answer is a contiguous subarray or substring',
    'You want the longest / shortest / best window meeting a rule',
    'Adding or removing one element updates the window cheaply',
  ],
  problems: [maxSumK, longestSubstring, minSubarray],
}
