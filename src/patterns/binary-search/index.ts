import type { Pattern } from '../../engine/types'
import { classicBinarySearch } from './classic/problem'
import { rotatedMin } from './rotated-min/problem'
import { searchInsert } from './search-insert/problem'

export const binarySearch: Pattern = {
  id: 'binary-search',
  title: 'Binary Search',
  summary:
    'Look at the middle of a sorted search space. One comparison tells you which half cannot contain the answer, so you throw it away. Each step halves what is left, so even a million elements take about 20 steps: O(log n).',
  whenToUse: [
    'The data is sorted (or the answer space is monotonic)',
    'One comparison tells you which side the answer is on',
    'You need better than O(n)',
  ],
  problems: [classicBinarySearch, searchInsert, rotatedMin],
}
