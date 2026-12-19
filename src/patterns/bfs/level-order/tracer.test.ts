import { describe, expect, it } from 'vitest'
import { buildTree, nodeMap, randomLevelOrder } from '../../shared/tree'
import { expectValidFrames, rng } from '../../testUtils'
import { code } from './code.py'
import { formatLevels, trace } from './tracer'

/** Reference: DFS that files each node under its depth. */
function brute(level: (number | null)[]) {
  const { rootId, nodes } = buildTree(level)
  const byId = nodeMap(nodes)
  const out: (number | string)[][] = []
  const walk = (id: string | null, d: number) => {
    if (!id) return
    const n = byId.get(id)!
    ;(out[d] ??= []).push(n.value)
    walk(n.left, d + 1)
    walk(n.right, d + 1)
  }
  walk(rootId, 0)
  return out.length ? formatLevels(out) : '[]'
}
const run = (tree: (number | null)[]) => {
  const f = trace({ tree })
  expectValidFrames(f, code)
  return f.at(-1)!.result
}

describe('BFS level order', () => {
  it('solves the classic example', () => expect(run([3, 9, 20, null, null, 15, 7])).toBe('[[3], [9, 20], [15, 7]]'))
  it('matches a DFS reference on random trees', () => {
    const rand = rng(31)
    for (let t = 0; t < 200; t++) {
      const tree = randomLevelOrder(rand, 15)
      expect(run(tree)).toBe(brute(tree))
    }
  })
  it('handles empty and skewed trees', () => {
    expect(run([])).toBe('[]')
    expect(run([1])).toBe('[[1]]')
    expect(run([1, null, 2, null, 3, null, 4])).toBe('[[1], [2], [3], [4]]')
  })
})
