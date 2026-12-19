import type { ArrayStructure, Frame, PointerMark, RangeMark } from '../../../engine/types'
import { LINE } from './code.py'

export type SearchInsertInput = { nums: number[]; target: number }

export function trace({ nums: input, target }: SearchInsertInput): Frame[] {
  const nums = [...input].sort((a, b) => a - b)
  const wasSorted = nums.every((v, i) => v === input[i])
  const n = nums.length
  const frames: Frame[] = []
  let lo = 0
  let hi = n
  let mid: number | null = null
  const asked = { lo: false, hi: false }

  /** The answer is somewhere in [lo, hi]; hi may be n, meaning "after the last element". */
  function array(extra: RangeMark[] = [], showMid = true): ArrayStructure {
    const ranges: RangeMark[] = []
    const pointers: PointerMark[] = []
    if (lo > 0) ranges.push({ from: 0, to: Math.min(lo, n) - 1, style: 'eliminated' })
    if (hi < n) ranges.push({ from: hi, to: n - 1, style: 'eliminated' })
    if (lo < hi) ranges.push({ from: lo, to: hi - 1, style: 'window' })
    if (lo < n) pointers.push({ name: 'lo', index: lo })
    if (showMid && mid !== null && mid < n) pointers.push({ name: 'mid', index: mid })
    if (hi < n) pointers.push({ name: 'hi', index: hi })
    return { kind: 'array', id: 'nums', label: 'nums', values: nums, pointers, ranges: [...ranges, ...extra] }
  }
  const vars = () => ({ target, lo, hi, mid })
  const hiText = () => (hi === n ? `${hi} (one past the end)` : String(hi))

  frames.push({
    line: LINE.def,
    note: `${wasSorted ? '' : `Your input was sorted to [${nums.join(', ')}]. `}Find where ${target} is, or where it would go to keep the array sorted: the first index whose value is ≥ ${target}.`,
    vars: { target },
    structures: [{ ...array(), pointers: [], ranges: [] }],
  })
  frames.push({
    line: LINE.init,
    note: `hi starts at len(nums) = ${n}, not ${n - 1}: the answer could be "after everything". The answer is always in lo..hi.`,
    vars: vars(),
    structures: [array([], false)],
  })

  while (true) {
    if (!(lo < hi)) {
      frames.push({ line: LINE.loop, note: `lo == hi == ${lo}: only one possible answer is left.`, vars: vars(), structures: [array([], false)] })
      break
    }
    frames.push({ line: LINE.loop, note: `lo < hi (${lo} < ${hiText()}): more than one candidate left.`, vars: vars(), structures: [array([], false)] })
    mid = Math.floor((lo + hi) / 2)
    const midMark: RangeMark[] = [{ from: mid, to: mid, style: 'compare' }]
    frames.push({ line: LINE.mid, note: `mid = (${lo} + ${hi}) // 2 = ${mid}, nums[mid] = ${nums[mid]}.`, vars: vars(), structures: [array(midMark)] })

    const less = nums[mid] < target
    const key = less ? 'lo' : 'hi'
    const ask = !asked[key]
    asked[key] = true
    frames.push({
      line: LINE.check,
      note: less ? `Is nums[mid] < target? ${nums[mid]} < ${target}: yes.` : `Is nums[mid] < target? ${nums[mid]} ≥ ${target}: no.`,
      vars: vars(),
      structures: [array(midMark)],
      predict: !ask
        ? undefined
        : less
          ? {
              prompt: `nums[mid] = ${nums[mid]} < ${target}. What is the new search range?`,
              options: [`lo = mid + 1 = ${mid + 1}`, `lo = mid = ${mid}`, `hi = mid = ${mid}`],
              answerIndex: 0,
              explanation: `nums[mid] is too small to be the answer, and so is everything before it, so lo jumps past mid.`,
            }
          : {
              prompt: `nums[mid] = ${nums[mid]} ≥ ${target}. Why set hi = mid rather than mid - 1?`,
              options: ['mid itself might be the answer', 'It makes the loop faster', 'To avoid going out of bounds'],
              answerIndex: 0,
              explanation: `nums[mid] is ≥ ${target}, so index ${mid} is a valid place for ${target}. We just don't know yet if an earlier index also is, so keep mid in the range.`,
            },
    })
    if (less) {
      lo = mid + 1
      frames.push({ line: LINE.moveLo, note: `nums[mid] and everything left of it are too small, so lo = mid + 1 = ${lo}.`, vars: vars(), structures: [array()] })
    } else {
      hi = mid
      frames.push({ line: LINE.moveHi, note: `mid could be the answer (but maybe something further left is too), so hi = mid = ${hi}. Everything after mid is ruled out.`, vars: vars(), structures: [array()] })
    }
  }

  const found = lo < n && nums[lo] === target
  frames.push({
    line: LINE.ret,
    note: found
      ? `${target} is at index ${lo}.`
      : lo === n
        ? `${target} is bigger than everything, so it goes at the end: index ${lo}.`
        : `${target} isn't in the array; it would go at index ${lo}, just before ${nums[lo]}.`,
    vars: vars(),
    structures: [array(lo < n ? [{ from: lo, to: lo, style: 'found' }] : [], false)],
    done: true,
    result: String(lo),
  })
  return frames
}
