import type { ArrayStructure, Frame, ListStructure, PointerMark, RangeMark, Structure } from '../../../engine/types'
import { CallStack } from '../../shared/callStack'
import { CallTree } from '../../shared/callTree'
import { fmtList, fmtLists, popOptions, unique } from '../shared'
import { LINE } from './code.py'

export type SubsetsInput = { nums: number[] }

export function trace({ nums: input }: SubsetsInput): Frame[] {
  const nums = unique(input)
  const n = nums.length
  const frames: Frame[] = []
  const path: number[] = []
  const result: number[][] = []
  let start: number | null = null
  let i: number | null = null
  let predicts = 0
  const cs = new CallStack('stack', "call stack (each call has its own start and i; path and result are shared)")
  cs.push('subsets(nums)')
  const tree = new CallTree('calls', 'recursion tree: one node per backtrack() call, labelled with the number it just added')

  function structures(extra: RangeMark[] = []): Structure[] {
    const pointers: PointerMark[] = []
    const ranges: RangeMark[] = []
    if (start !== null && start > 0) ranges.push({ from: 0, to: Math.min(start, n) - 1, style: 'eliminated' })
    if (start !== null && start < n) pointers.push({ name: 'start', index: start })
    if (i !== null && i < n) pointers.push({ name: 'i', index: i })
    const a: ArrayStructure = { kind: 'array', id: 'nums', label: 'nums (grey = before start, not allowed here)', values: nums, pointers, ranges: [...ranges, ...extra] }
    const p: ListStructure = { kind: 'list', id: 'path', label: 'path (current choice)', items: path.map(String) }
    const r: ListStructure = { kind: 'list', id: 'result', label: `result (${result.length} subsets)`, items: result.map(fmtList), highlight: result.length ? [result.length - 1] : [] }
    return [a, p, r, cs.snapshot(), tree.snapshot()]
  }
  const vars = () => ({ start, i, 'len(path)': path.length })

  function backtrack(s: number) {
    tree.enter(path.length ? String(path[path.length - 1]) : '[]')
    cs.push(`backtrack(start=${s})`, s === 0 ? 'line 9: backtrack(0)' : 'line 7: backtrack(i + 1)')
    start = s
    i = null
    result.push([...path])
    frames.push({
      line: LINE.record,
      note: `backtrack(${s}): every path is a valid subset, so record ${fmtList(path)}.`,
      vars: vars(),
      structures: structures(),
    })
    for (let k = s; k < n; k++) {
      start = s
      i = k
      cs.set({ i: k })
      frames.push({
        line: LINE.loop,
        note: `Try adding nums[${k}] = ${nums[k]}. Only indices from start = ${s} on are allowed, so each subset is built in one order and never repeated.`,
        vars: vars(),
        structures: structures([{ from: k, to: k, style: 'active' }]),
      })
      path.push(nums[k])
      frames.push({ line: LINE.choose, note: `Choose ${nums[k]}: path = ${fmtList(path)}.`, vars: vars(), structures: structures([{ from: k, to: k, style: 'found' }]) })
      frames.push({ line: LINE.recurse, note: `Explore every subset that starts with ${fmtList(path)}: call backtrack(${k + 1}).`, vars: vars(), structures: structures() })
      backtrack(k + 1)
      start = s
      i = k
      const ask = predicts < 2 && path.length >= 2
      let predict
      if (ask) {
        predicts++
        const options = popOptions(path, nums[k + 1])
        predict = {
          prompt: `Back from backtrack(${k + 1}): every subset starting with ${fmtList(path)} is done. What does path become next?`,
          options,
          answerIndex: 0,
          explanation: `Undo the last choice: pop ${nums[k]}, leaving ${options[0]}. That is the "backtrack" step: return to the previous state and try the next option from there.`,
        }
      }
      frames.push({ line: LINE.recurse, note: `Back in backtrack(${s}). All subsets that start with ${fmtList(path)} have been recorded.`, vars: vars(), structures: structures(), predict })
      path.pop()
      tree.undo()
      frames.push({ line: LINE.undo, note: `Undo the choice: pop ${nums[k]}, so path = ${fmtList(path)}.`, vars: vars(), structures: structures() })
    }
    start = s
    i = null
    frames.push({ line: LINE.loop, note: `backtrack(${s}) has tried every number from index ${s}. Return.`, vars: vars(), structures: structures() })
    tree.exit()
    cs.pop()
  }

  frames.push({
    line: LINE.def,
    note: `List every subset of [${nums.join(', ')}]${nums.length < input.length ? ' (duplicates removed)' : ''}. For each number we either take it or not, so there will be 2^${n} = ${2 ** n} subsets.`,
    vars: {},
    structures: structures(),
  })
  frames.push({ line: LINE.init, note: 'result collects answers; path is the subset being built.', vars: vars(), structures: structures() })
  frames.push({ line: LINE.start, note: 'Start with an empty path, allowed to use every index: backtrack(0).', vars: vars(), structures: structures() })
  backtrack(0)
  start = null
  i = null
  frames.push({ line: LINE.ret, note: `Done: ${result.length} subsets.`, vars: vars(), structures: structures(), done: true, result: fmtLists(result) })
  tree.layout(frames)
  return frames
}
