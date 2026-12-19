import type { Pattern } from '../../engine/types'
import { islands } from './islands/problem'
import { maxDepth } from './max-depth/problem'

export const dfs: Pattern = {
  id: 'dfs',
  title: 'Depth-First Search (DFS)',
  summary:
    'Go as deep as possible down one path, then back up and try the next. Recursion gives you this for free: every call waits on the call stack until the calls it made have finished. DFS answers questions about whole subtrees or connected regions.',
  whenToUse: [
    "A node's answer depends on its children's answers (heights, sums, paths)",
    'You need to explore or mark a whole connected region',
    'Path length does not matter, only reaching everything',
  ],
  problems: [maxDepth, islands],
}
