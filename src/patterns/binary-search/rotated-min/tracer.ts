import type { ArrayStructure, Frame, PointerMark, RangeMark } from '../../../engine/types'
import { LINE } from './code.py'

export type RotatedMinInput = { nums: number[]; rotate: number }

/** Sort and de-duplicate, then rotate right `rotate` times (LeetCode's wording), e.g. [0,1,2,4,5,6,7] by 4 → [4,5,6,7,0,1,2]. */
export function makeRotated(nums: number[], rotate: number) {
  const sorted = [...new Set(nums)].sort((a, b) => a - b)
  const k = sorted.length === 0 ? 0 : ((rotate % sorted.length) + sorted.length) % sorted.length
  const cut = sorted.length - k
  return [...sorted.slice(cut), ...sorted.slice(0, cut)]
}

export function trace({ nums: input, rotate }: RotatedMinInput): Frame[] {
  const nums = makeRotated(input, rotate)
  const n = nums.length
  const frames: Frame[] = []
  let lo = 0
  let hi = n - 1
  let mid: number | null = null
  const asked = { right: false, left: false }

  function array(extra: RangeMark[] = [], showMid = true): ArrayStructure {
    const ranges: RangeMark[] = []
    const pointers: PointerMark[] = []
    if (lo > 0) ranges.push({ from: 0, to: Math.min(lo, n) - 1, style: 'eliminated' })
    if (hi < n - 1) ranges.push({ from: hi + 1, to: n - 1, style: 'eliminated' })
    if (lo <= hi) ranges.push({ from: lo, to: hi, style: 'window' })
    pointers.push({ name: 'lo', index: lo })
    if (showMid && mid !== null) pointers.push({ name: 'mid', index: mid })
    pointers.push({ name: 'hi', index: hi })
    return { kind: 'array', id: 'nums', label: 'nums', values: nums, pointers, ranges: [...ranges, ...extra] }
  }
  const vars = () => ({ lo, hi, mid })

  frames.push({
    line: LINE.def,
    note: `A sorted array was rotated: [${nums.join(', ')}]. Somewhere it "drops" back to its smallest value. Find that minimum in O(log n).`,
    vars: {},
    structures: [{ ...array(), pointers: [], ranges: [] }],
  })
  frames.push({ line: LINE.init, note: `Search the whole array: lo = 0, hi = ${hi}.`, vars: vars(), structures: [array([], false)] })

  while (true) {
    if (!(lo < hi)) {
      frames.push({ line: LINE.loop, note: `lo == hi == ${lo}: the minimum is pinned down.`, vars: vars(), structures: [array([], false)] })
      break
    }
    frames.push({ line: LINE.loop, note: `lo < hi (${lo} < ${hi}): keep narrowing.`, vars: vars(), structures: [array([], false)] })
    mid = Math.floor((lo + hi) / 2)
    const cmp: RangeMark[] = [
      { from: mid, to: mid, style: 'compare' },
      { from: hi, to: hi, style: 'compare' },
    ]
    frames.push({ line: LINE.mid, note: `mid = ${mid}. Compare nums[mid] = ${nums[mid]} with nums[hi] = ${nums[hi]}.`, vars: vars(), structures: [array(cmp)] })

    const right = nums[mid] > nums[hi]
    const key = right ? 'right' : 'left'
    const ask = !asked[key]
    asked[key] = true
    frames.push({
      line: LINE.check,
      note: right
        ? `${nums[mid]} > ${nums[hi]}: the values go up then drop somewhere after mid, so the drop (the minimum) is to the right of mid.`
        : `${nums[mid]} < ${nums[hi]}: mid..hi is sorted with no drop, so the minimum is mid or to its left.`,
      vars: vars(),
      structures: [array(cmp)],
      predict: ask
        ? {
            prompt: `nums[mid] = ${nums[mid]} ${right ? '>' : '<'} nums[hi] = ${nums[hi]}. Where is the minimum?`,
            options: ['Strictly right of mid', 'At mid or left of it'],
            answerIndex: right ? 0 : 1,
            explanation: right
              ? 'If the middle is bigger than the end, the array must drop somewhere between them. Everything up to mid is part of the higher, rotated-in part.'
              : 'If the middle is smaller than the end, mid..hi is in order, so nothing after mid can be smaller than nums[mid]. mid itself might be the minimum.',
          }
        : undefined,
    })
    if (right) {
      lo = mid + 1
      frames.push({ line: LINE.moveLo, note: `lo = ${lo}. Indices up to ${mid} are ruled out.`, vars: vars(), structures: [array()] })
    } else {
      hi = mid
      frames.push({ line: LINE.moveHi, note: `hi = ${hi}. Indices after ${mid} are ruled out; mid stays in.`, vars: vars(), structures: [array()] })
    }
  }

  frames.push({
    line: LINE.ret,
    note: `The minimum is nums[${lo}] = ${nums[lo]}.`,
    vars: vars(),
    structures: [array([{ from: lo, to: lo, style: 'found' }], false)],
    done: true,
    result: String(nums[lo]),
  })
  return frames
}
