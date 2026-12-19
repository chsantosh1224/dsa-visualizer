import type { Pattern } from '../../engine/types'
import { gridPath } from './grid-path/problem'
import { levelOrder } from './level-order/problem'

export const bfs: Pattern = {
  id: 'bfs',
  title: 'Breadth-First Search (BFS)',
  summary:
    'Explore outward in rings: first everything one step away, then everything two steps away, and so on. A queue (first in, first out) makes this happen automatically. Because cells come out in order of distance, the first time BFS reaches a target is along a shortest path.',
  whenToUse: [
    'You need the shortest path in an unweighted graph or grid',
    'You want to process a tree level by level',
    'The answer depends on "how many steps away" something is',
  ],
  problems: [levelOrder, gridPath],
}
