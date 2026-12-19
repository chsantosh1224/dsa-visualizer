import type { Pattern } from '../../engine/types'
import { kthLargest } from './kth-largest/problem'
import { lastStone } from './last-stone/problem'

export const heap: Pattern = {
  id: 'heap',
  title: 'Heap',
  summary:
    'A heap keeps the smallest (min-heap) or largest (max-heap) item on top, ready in O(1), and repairs itself in O(log n) after each push or pop by swapping along one path. Use it whenever you repeatedly need "the best one right now", or the top k of a stream.',
  whenToUse: [
    'You repeatedly need the current minimum or maximum',
    'You want the k largest / smallest items without sorting everything',
    'Items arrive over time and the best one changes',
  ],
  problems: [kthLargest, lastStone],
}
