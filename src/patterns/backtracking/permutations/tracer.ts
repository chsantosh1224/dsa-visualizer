import type { ArrayStructure, Frame, ListStructure, PointerMark, RangeMark, Structure } from '../../../engine/types'
import { CallStack } from '../../shared/callStack'
import { CallTree } from '../../shared/callTree'
import { fmtList, fmtLists, popOptions, unique } from '../shared'
import { LINE } from './code.py'

export type PermutationsInput = { nums: number[] }

export function trace({ nums: input }: PermutationsInput): Frame[] {
  const nums = unique(input)
  const n = nums.length
  const frames: Frame[] = []
  const path: number[] = []
  const used = nums.map(() => false)
  const result: number[][] = []
  let i: number | null = null
  let askedSkip = false
  let askedPop = false
  const cs = new CallStack('stack', "call stack (each call has its own i; path, used and result are shared)")
  cs.push('permute(nums)')
  const tree = new CallTree('calls', 'recursion tree: one node per backtrack() call, labelled with the number it just placed')

  function structures(extra: RangeMark[] = []): Structure[] {
    const pointers: PointerMark[] = i !== null ? [{ name: 'i', index: i }] : []
    const ranges: RangeMark[] = used.flatMap((u, k) => (u ? [{ from: k, to: k, style: 'eliminated' as const }] : []))
    const a: ArrayStructure = { kind: 'array', id: 'nums', label: 'nums (grey = used, already in path)', values: nums, pointers, ranges: [...ranges, ...extra] }
    const p: ListStructure = { kind: 'list', id: 'path', label: 'path', items: path.map(String) }
    const r: ListStructure = { kind: 'list', id: 'result', label: `result (${result.length} permutations)`, items: result.map(fmtList), highlight: result.length ? [result.length - 1] : [] }
    return [a, p, r, cs.snapshot(), tree.snapshot()]
  }
  const vars = () => ({ i, 'len(path)': path.length })

  function backtrack() {
    tree.enter(path.length ? String(path[path.length - 1]) : '[]')
    cs.push('backtrack()', cs.depth === 1 ? 'line 16: backtrack()' : 'line 13: backtrack()')
    if (path.length === n) {
      tree.found()
      result.push([...path])
      i = null
      frames.push({ line: LINE.record, note: `path has all ${n} numbers: record ${fmtList(path)} and return.`, vars: vars(), structures: structures() })
      tree.exit()
      cs.pop()
      return
    }
    for (let k = 0; k < n; k++) {
      if (used[k]) {
        if (!askedSkip && !frames.at(-1)!.predict) {
          askedSkip = true
          frames.at(-1)!.predict = {
            prompt: `Next the loop tries i = ${k}, but nums[${k}] = ${nums[k]} is already in path. What happens?`,
            options: ['Skip it (continue)', 'Add it again', 'Undo the whole path'],
            answerIndex: 0,
            explanation: 'A permutation uses each number once. used[i] remembers which numbers are in path, so the loop simply skips them.',
          }
        }
        i = k
        cs.set({ i: k })
        frames.push({ line: LINE.skip, note: `nums[${k}] = ${nums[k]} is already used. Skip it.`, vars: vars(), structures: structures([{ from: k, to: k, style: 'compare' }]) })
        continue
      }
      used[k] = true
      path.push(nums[k])
      i = k
      cs.set({ i: k })
      frames.push({
        line: LINE.choose,
        note: `Position ${path.length - 1} gets ${nums[k]}: mark it used and append it. path = ${fmtList(path)}.`,
        vars: vars(),
        structures: structures([{ from: k, to: k, style: 'found' }]),
      })
      frames.push({
        line: LINE.recurse,
        note: path.length === n ? 'Recurse: path is full now.' : `Recurse to fill position ${path.length} from the ${n - path.length} unused number${n - path.length > 1 ? 's' : ''}.`,
        vars: vars(),
        structures: structures(),
      })
      backtrack()
      i = k
      let predict
      if (!askedPop && path.length >= 2) {
        askedPop = true
        const options = popOptions(path, undefined)
        predict = {
          prompt: `Back from the call: every permutation starting with ${fmtList(path)} is recorded. What does path become?`,
          options,
          answerIndex: 0,
          explanation: `Undo the last choice: pop ${nums[k]} (and mark it unused), leaving ${options[0]}. Then the loop tries the next number in that position.`,
        }
      }
      frames.push({ line: LINE.recurse, note: `Back: all permutations starting with ${fmtList(path)} are done.`, vars: vars(), structures: structures(), predict })
      path.pop()
      used[k] = false
      tree.undo()
      frames.push({ line: LINE.undo, note: `Undo: pop ${nums[k]} and mark it unused. path = ${fmtList(path)}.`, vars: vars(), structures: structures() })
    }
    i = null
    tree.exit()
    cs.pop()
  }

  frames.push({
    line: LINE.def,
    note: `List every ordering of [${nums.join(', ')}]${nums.length < input.length ? ' (duplicates removed)' : ''}. Fill one position at a time with any unused number: ${n}! = ${[...Array(n).keys()].reduce((a, k) => a * (k + 1), 1)} orderings.`,
    vars: {},
    structures: structures(),
  })
  frames.push({ line: LINE.init, note: 'result collects answers; path is the ordering being built.', vars: vars(), structures: structures() })
  frames.push({ line: LINE.used, note: 'used[i] says whether nums[i] is already in path.', vars: vars(), structures: structures() })
  frames.push({ line: LINE.start, note: 'Start with an empty path.', vars: vars(), structures: structures() })
  backtrack()
  frames.push({ line: LINE.ret, note: `Done: ${result.length} permutations.`, vars: vars(), structures: structures(), done: true, result: fmtLists(result) })
  tree.layout(frames)
  return frames
}
