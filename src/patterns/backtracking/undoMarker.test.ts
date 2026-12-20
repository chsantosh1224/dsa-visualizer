import { describe, expect, it } from 'vitest'
import type { CallTreeStructure, Frame } from '../../engine/types'
import { LINE as Q } from './n-queens/code.py'
import { trace as queens } from './n-queens/tracer'
import { LINE as P } from './permutations/code.py'
import { trace as permute } from './permutations/tracer'
import { LINE as S } from './subsets/code.py'
import { trace as subsets } from './subsets/tracer'

const undoMarks = (f: Frame) => (f.structures.find((s) => s.kind === 'callTree') as CallTreeStructure).marks.filter((m) => m.style === 'compare')

/** Exactly the undo frames mark one node: a child of the current call. */
function check(frames: Frame[], undoLine: number) {
  let undos = 0
  for (const f of frames) {
    const marks = undoMarks(f)
    if (f.line !== undoLine) {
      expect(marks).toHaveLength(0)
      continue
    }
    undos++
    expect(marks).toHaveLength(1)
    const t = f.structures.find((s) => s.kind === 'callTree') as CallTreeStructure
    const active = t.marks.find((m) => m.style === 'active')!.id
    expect(t.nodes.find((n) => n.id === marks[0].id)!.parent).toBe(active)
  }
  expect(undos).toBeGreaterThan(0)
}

describe('recursion tree undo marker', () => {
  it('subsets', () => check(subsets({ nums: [1, 2, 3] }), S.undo))
  it('permutations', () => check(permute({ nums: [1, 2, 3] }), P.undo))
  it('n-queens', () => check(queens({ n: 4 }), Q.remove))
})
