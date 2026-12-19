import type { ArrayStructure, Frame, PointerMark, RangeMark, VarValue } from '../../../engine/types'
import { LINE } from './code.py'

export type BinarySearchInput = { nums: number[]; target: number }

export function trace({ nums: input, target }: BinarySearchInput): Frame[] {
  const nums = [...input].sort((a, b) => a - b)
  const n = nums.length
  const frames: Frame[] = []
  const wasSorted = nums.every((v, i) => v === input[i])
  let askedLess = false
  let askedGreater = false

  let lo = 0
  let hi = n - 1
  let mid: number | null = null

  /** The live search space [lo, hi] is drawn as a window; everything outside it is eliminated. */
  function array(opts: { started?: boolean; extra?: RangeMark[]; showMid?: boolean } = {}): ArrayStructure {
    const { started = true, extra = [], showMid = true } = opts
    const ranges: RangeMark[] = []
    const pointers: PointerMark[] = []
    if (started) {
      if (lo > 0) ranges.push({ from: 0, to: Math.min(lo, n) - 1, style: 'eliminated' })
      if (hi < n - 1) ranges.push({ from: Math.max(hi + 1, 0), to: n - 1, style: 'eliminated' })
      if (lo <= hi) ranges.push({ from: lo, to: hi, style: 'window' })
      if (lo >= 0 && lo < n) pointers.push({ name: 'lo', index: lo })
      if (showMid && mid !== null && mid >= 0 && mid < n) pointers.push({ name: 'mid', index: mid })
      if (hi >= 0 && hi < n) pointers.push({ name: 'hi', index: hi })
    }
    return { kind: 'array', id: 'nums', label: 'nums', values: nums, pointers, ranges: [...ranges, ...extra] }
  }
  const vars = (): Record<string, VarValue> => ({ target, lo, hi, mid })

  const sortNote = wasSorted
    ? 'The array is sorted, which is what lets us throw away half of it at every step.'
    : `Binary search needs a sorted array, so your input was sorted to [${nums.join(', ')}].`
  frames.push({
    line: LINE.def,
    note: `${sortNote} Goal: find the index of ${target}.`,
    vars: { target },
    structures: [array({ started: false })],
  })
  frames.push({
    line: LINE.init,
    note:
      n === 0
        ? 'The array is empty: lo = 0 and hi = -1, so there is nothing to search.'
        : `The target could be anywhere, so the search space starts as the whole array: lo = 0, hi = ${hi}.`,
    vars: { target, lo, hi },
    structures: [array()],
  })

  while (true) {
    if (!(lo <= hi)) {
      frames.push({
        line: LINE.loop,
        note:
          n === 0
            ? `lo <= hi is 0 <= -1: false. The loop never runs.`
            : `lo (${lo}) > hi (${hi}): the search space is empty. Every element has been ruled out.`,
        vars: vars(),
        structures: [array({ showMid: false })],
      })
      break
    }
    const size = hi - lo + 1
    frames.push({
      line: LINE.loop,
      note: `lo <= hi (${lo} <= ${hi}): ${size} element${size === 1 ? '' : 's'} left to search.`,
      vars: vars(),
      structures: [array({ showMid: false })],
    })

    mid = Math.floor((lo + hi) / 2)
    const midMark: RangeMark[] = [{ from: mid, to: mid, style: 'compare' }]
    frames.push({
      line: LINE.mid,
      note: `mid = (${lo} + ${hi}) // 2 = ${mid}. Check the middle element: nums[${mid}] = ${nums[mid]}.`,
      vars: vars(),
      structures: [array({ extra: midMark })],
    })

    const v = nums[mid]
    if (v === target) {
      frames.push({
        line: LINE.checkEqual,
        note: `nums[${mid}] == ${target}? Yes!`,
        vars: vars(),
        structures: [array({ extra: midMark })],
      })
      frames.push({
        line: LINE.returnFound,
        note: `Found ${target} at index ${mid}.`,
        vars: vars(),
        structures: [array({ extra: [{ from: mid, to: mid, style: 'found' }] })],
        done: true,
        result: String(mid),
      })
      return frames
    }

    const less = v < target
    const ask = less ? !askedLess : !askedGreater
    if (less) askedLess = true
    else askedGreater = true
    frames.push({
      line: LINE.checkEqual,
      note: `nums[${mid}] == ${target}? No: ${v} ≠ ${target}.`,
      vars: vars(),
      structures: [array({ extra: midMark })],
      predict: ask
        ? {
            prompt: `nums[mid] = ${v} ${less ? '<' : '>'} target ${target}. Which half do we keep?`,
            options: [`Left half (lo..${mid - 1})`, `Right half (${mid + 1}..hi)`],
            answerIndex: less ? 1 : 0,
            explanation: less
              ? `Everything left of mid is ≤ ${v}, which is already too small, so the target can only be on the right.`
              : `Everything right of mid is ≥ ${v}, which is already too big, so the target can only be on the left.`,
          }
        : undefined,
    })

    frames.push({
      line: LINE.checkLess,
      note: less
        ? `${v} < ${target} → the target must be to the right of mid.`
        : `${v} > ${target} → the target must be to the left of mid.`,
      vars: vars(),
      structures: [array({ extra: midMark })],
    })

    if (less) {
      const old = lo
      lo = mid + 1
      frames.push({
        line: LINE.moveLo,
        note: `lo = mid + 1 = ${lo}. Indices ${old}..${mid} are discarded: they are all ≤ ${v} < ${target}.`,
        vars: vars(),
        structures: [array()],
      })
    } else {
      const old = hi
      hi = mid - 1
      frames.push({
        line: LINE.moveHi,
        note: `hi = mid - 1 = ${hi}. Indices ${mid}..${old} are discarded: they are all ≥ ${v} > ${target}.`,
        vars: vars(),
        structures: [array()],
      })
    }
  }

  frames.push({
    line: LINE.returnMissing,
    note: `${target} isn't in the array, so return -1.`,
    vars: vars(),
    structures: [array({ showMid: false })],
    done: true,
    result: '-1',
  })
  return frames
}
