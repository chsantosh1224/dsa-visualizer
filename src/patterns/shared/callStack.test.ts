import { describe, expect, it } from 'vitest'
import type { CallStackStructure, CallTreeStructure, Frame } from '../../engine/types'
import { trace as queens } from '../backtracking/n-queens/tracer'
import { trace as permute } from '../backtracking/permutations/tracer'
import { trace as subsets } from '../backtracking/subsets/tracer'
import { trace as islands } from '../dfs/islands/tracer'
import { trace as maxDepth } from '../dfs/max-depth/tracer'

const stackOf = (f: Frame) => f.structures.find((s) => s.kind === 'callStack') as CallStackStructure
const treeOf = (f: Frame) => f.structures.find((s) => s.kind === 'callTree') as CallTreeStructure | undefined

describe('call stack panel', () => {
  it('backtracking: the stack is the outer function plus the lit path in the tree', () => {
    for (const frames of [subsets({ nums: [1, 2, 3] }), permute({ nums: [1, 2, 3] }), queens({ n: 4 })]) {
      for (const f of frames) {
        const live = treeOf(f)!.marks.filter((m) => m.style === 'active' || m.style === 'window').length
        expect(stackOf(f).frames.length).toBe(live + 1)
      }
      expect(stackOf(frames.at(-1)!).frames).toHaveLength(1) // only the outer function is left
    }
  })

  it('each call keeps its own locals', () => {
    // In subsets([1, 2, 3]) there is a moment where backtrack(1) waits with i = 1 while backtrack(2) runs with i = 2.
    const seen = subsets({ nums: [1, 2, 3] }).some((f) => {
      const fr = stackOf(f).frames
      return fr.length === 4 && fr[2].locals.i === 1 && fr[3].locals.i === 2 && fr[2].waitingAt === 'line 7: backtrack(i + 1)'
    })
    expect(seen).toBe(true)
  })

  it('DFS problems end with an empty or outer-only stack', () => {
    expect(stackOf(maxDepth({ tree: [3, 9, 20, null, null, 15, 7] }).at(-1)!).frames).toHaveLength(0)
    const g = islands({ grid: [['1', '1'], ['0', '1']] })
    expect(stackOf(g.at(-1)!).frames.map((f) => f.call)).toEqual(['num_islands(grid)'])
    expect(Math.max(...g.map((f) => stackOf(f).frames.length))).toBe(4) // num_islands → sink → sink → sink
  })
})
