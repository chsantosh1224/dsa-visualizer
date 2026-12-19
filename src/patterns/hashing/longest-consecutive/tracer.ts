import type { ArrayStructure, Frame, ListStructure, RangeMark, Structure } from '../../../engine/types'
import { LINE } from './code.py'

export type LongestConsecutiveInput = { nums: number[] }

export function trace({ nums }: LongestConsecutiveInput): Frame[] {
  const frames: Frame[] = []
  const values = [...new Set(nums)] // iteration order: first appearance
  const pos = new Map(values.map((v, i) => [v, i]))
  let x: number | null = null
  let run: number[] = []
  let best = 0
  let bestRun: number[] = []
  const asked = { skip: false, start: false }

  function structures(extra: RangeMark[] = []): Structure[] {
    const ranges: RangeMark[] = run.map((v) => ({ from: pos.get(v)!, to: pos.get(v)!, style: 'window' as const }))
    const a: ArrayStructure = {
      kind: 'array',
      id: 'set',
      label: 'num_set (blue = the run being counted)',
      values,
      pointers: x !== null ? [{ name: 'x', index: pos.get(x)! }] : [],
      ranges: [...ranges, ...extra],
    }
    const l: ListStructure = { kind: 'list', id: 'run', label: 'current run', items: run.map(String) }
    return [a, l]
  }
  const mark = (v: number, style: RangeMark['style']): RangeMark => ({ from: pos.get(v)!, to: pos.get(v)!, style })
  const vars = (extra: Record<string, number | null> = {}) => ({ x, best, ...extra })

  frames.push({
    line: LINE.def,
    note: 'Find the longest run of consecutive integers (like 1, 2, 3, 4) using numbers from the array in any order. Sorting would cost O(n log n); a set does it in O(n).',
    vars: {},
    structures: structures(),
  })
  frames.push({
    line: LINE.set,
    note: `Put every number in a set${values.length < nums.length ? ' (duplicates disappear)' : ''}. Now "is v here?" takes O(1). (Python's set order may differ from this picture; the answer doesn't.)`,
    vars: {},
    structures: structures(),
  })
  frames.push({ line: LINE.best, note: 'best is the longest run so far.', vars: vars(), structures: structures() })

  for (const v of values) {
    x = v
    run = []
    frames.push({ line: LINE.loop, note: `x = ${v}.`, vars: vars(), structures: structures([mark(v, 'active')]) })
    const start = !pos.has(v - 1)
    const key = start ? 'start' : 'skip'
    const ask = !asked[key] && (key === 'skip' || asked.skip)
    if (ask) asked[key] = true
    frames.push({
      line: LINE.isStart,
      note: ask
        ? `Is ${v - 1} in the set?`
        : start ? `${v - 1} is not in the set, so ${v} starts a run. Count it.` : `${v - 1} is in the set, so ${v} is in the middle of a run. Skip it: we count each run only from its start.`,
      vars: vars(),
      structures: structures(pos.has(v - 1) ? [mark(v, 'active'), mark(v - 1, 'compare')] : [mark(v, 'active')]),
      predict: ask
        ? {
            prompt: `x = ${v}. Should we count a run starting at ${v}?`,
            options: [`No: ${v - 1} is in the set, so ${v} isn't the start of a run`, `Yes: count ${v}, ${v + 1}, … upward`],
            answerIndex: start ? 1 : 0,
            explanation: start
              ? `${v - 1} is missing, so ${v} is where a run begins. Only run starts do the counting, which keeps the whole thing O(n).`
              : `The run containing ${v} will be counted from its start instead. Skipping here is what keeps the total work O(n), not O(n²).`,
          }
        : undefined,
    })
    if (!start) continue
    run = [v]
    frames.push({ line: LINE.len1, note: `A run of length 1: [${v}].`, vars: vars({ length: 1 }), structures: structures() })
    for (let length = 1; ; length++) {
      const nextVal = v + length
      if (!pos.has(nextVal)) {
        frames.push({ line: LINE.extend, note: `${nextVal} is not in the set. The run stops at length ${length}.`, vars: vars({ length }), structures: structures() })
        if (length > best) {
          best = length
          bestRun = [...run]
          frames.push({ line: LINE.updateBest, note: `New best: ${length}.`, vars: vars({ length }), structures: structures(run.map((r) => mark(r, 'found'))) })
        } else {
          frames.push({ line: LINE.updateBest, note: `${length} doesn't beat best = ${best}.`, vars: vars({ length }), structures: structures() })
        }
        break
      }
      frames.push({ line: LINE.extend, note: `${nextVal} is in the set: the run continues.`, vars: vars({ length }), structures: structures([mark(nextVal, 'compare')]) })
      run.push(nextVal)
      frames.push({ line: LINE.inc, note: `length = ${length + 1}: [${run.join(', ')}].`, vars: vars({ length: length + 1 }), structures: structures() })
    }
  }
  x = null
  run = []
  frames.push({
    line: LINE.ret,
    note: best ? `The longest run is [${bestRun.join(', ')}], length ${best}.` : 'The array is empty, so the answer is 0.',
    vars: vars(),
    structures: structures(bestRun.map((r) => mark(r, 'found'))),
    done: true,
    result: String(best),
  })
  return frames
}
