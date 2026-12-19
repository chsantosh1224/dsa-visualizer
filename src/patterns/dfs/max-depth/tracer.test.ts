import { describe, expect, it } from 'vitest'
import { buildTree, nodeMap, randomLevelOrder } from '../../shared/tree'
import { expectValidFrames, rng } from '../../testUtils'
import { code } from './code.py'
import { trace } from './tracer'

/** Reference: count levels with a BFS. */
function brute(level: (number | null)[]) {
  const { rootId, nodes } = buildTree(level)
  const byId = nodeMap(nodes)
  let depth = 0
  let layer = rootId ? [rootId] : []
  while (layer.length) {
    depth++
    layer = layer.flatMap((id) => [byId.get(id)!.left, byId.get(id)!.right].filter((x): x is string => x !== null))
  }
  return String(depth)
}
const run = (tree: (number | null)[]) => {
  const f = trace({ tree })
  expectValidFrames(f, code)
  return f
}

describe('DFS max depth', () => {
  it('solves the classic example', () => expect(run([3, 9, 20, null, null, 15, 7]).at(-1)!.result).toBe('3'))
  it('matches a BFS reference on random trees', () => {
    const rand = rng(51)
    for (let t = 0; t < 200; t++) {
      const tree = randomLevelOrder(rand, 15)
      expect(run(tree).at(-1)!.result).toBe(brute(tree))
    }
  })
  it('handles empty and skewed trees', () => {
    expect(run([]).at(-1)!.result).toBe('0')
    expect(run([1, 2, null, 3, null, 4]).at(-1)!.result).toBe('4')
  })
  it('predicts return values correctly', () => {
    const f = run([3, 9, 20, null, null, 15, 7])
    for (const [i, fr] of f.entries()) {
      if (!fr.predict) continue
      expect(f[i + 1].note).toContain(`= ${fr.predict.options[fr.predict.answerIndex]}.`)
    }
  })
})
