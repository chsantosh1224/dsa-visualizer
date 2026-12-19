import type { Pattern } from '../../engine/types'
import { longestConsecutive } from './longest-consecutive/problem'
import { twoSum } from './two-sum/problem'

export const hashing: Pattern = {
  id: 'hashing',
  title: 'Hashing',
  summary:
    'A hash map or set answers "have I seen this before?" in O(1). Store what you pass, then look things up instead of searching again. This trades a little memory for turning nested O(n²) loops into a single O(n) pass.',
  whenToUse: [
    'You keep asking whether a value (or its complement) appeared already',
    'You need counts, groups or the last position of values',
    'The input is unsorted and sorting would lose information or time',
  ],
  problems: [twoSum, longestConsecutive],
}
