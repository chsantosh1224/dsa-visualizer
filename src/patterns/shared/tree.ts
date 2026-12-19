import type { TreeNode } from '../../engine/types'

/** Build a tree from LeetCode-style level order, e.g. [3, 9, 20, null, null, 15, 7]. Ids are "n<index>". */
export function buildTree(level: (number | null)[]): { rootId: string | null; nodes: TreeNode[] } {
  if (level.length === 0 || level[0] === null) return { rootId: null, nodes: [] }
  const nodes: TreeNode[] = [{ id: 'n0', value: level[0], left: null, right: null }]
  const queue = [nodes[0]]
  let i = 1
  while (queue.length > 0 && i < level.length) {
    const parent = queue.shift()!
    for (const side of ['left', 'right'] as const) {
      if (i >= level.length) break
      const v = level[i]
      if (v !== null) {
        const child: TreeNode = { id: `n${i}`, value: v, left: null, right: null }
        parent[side] = child.id
        nodes.push(child)
        queue.push(child)
      }
      i++
    }
  }
  return { rootId: 'n0', nodes }
}

export function nodeMap(nodes: TreeNode[]) {
  return new Map(nodes.map((n) => [n.id, n]))
}

/** Random level-order array for tests. */
export function randomLevelOrder(rand: () => number, maxLen: number): (number | null)[] {
  const len = Math.floor(rand() * (maxLen + 1))
  const out: (number | null)[] = []
  for (let i = 0; i < len; i++) out.push(i > 0 && rand() < 0.3 ? null : Math.floor(rand() * 40) - 10)
  return out
}
