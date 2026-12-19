import type { ArrayStructure, Frame, PointerMark, RangeMark } from '../../../engine/types'
import { LINE } from './code.py'

export type MinSubarrayInput = { nums: number[]; target: number }

export function trace({ nums, target }: MinSubarrayInput): Frame[] {
  const n = nums.length
  const frames: Frame[] = []
  let left = 0
  let total = 0
  let best = Infinity
  let bestRange: [number, number] | null = null
  let right: number | null = null
  let askedShrink = false
  let askedGrow = false

  function array(extra: RangeMark[] = []): ArrayStructure {
    const pointers: PointerMark[] = []
    const ranges: RangeMark[] = []
    if (left > 0) ranges.push({ from: 0, to: Math.min(left, n) - 1, style: 'eliminated' })
    if (right !== null && left <= right) ranges.push({ from: left, to: right, style: 'window' })
    if (left < n) pointers.push({ name: 'left', index: left })
    if (right !== null && right < n) pointers.push({ name: 'right', index: right })
    return { kind: 'array', id: 'nums', label: 'nums', values: nums, pointers, ranges: [...ranges, ...extra] }
  }
  const vars = () => ({ target, left, right, total, best })

  frames.push({
    line: LINE.def,
    note: `Find the shortest run of numbers whose sum is at least ${target}. All numbers are positive, so growing the window always raises the sum and shrinking always lowers it.`,
    vars: { target },
    structures: [array()],
  })
  frames.push({ line: LINE.left, note: 'left is the start of the window.', vars: { target, left }, structures: [array()] })
  frames.push({ line: LINE.total, note: 'total is the sum of the current window.', vars: { target, left, total }, structures: [array()] })
  frames.push({ line: LINE.best, note: "best starts at infinity: we haven't found any valid window yet.", vars: vars(), structures: [array()] })

  for (right = 0; right < n; right++) {
    frames.push({ line: LINE.loop, note: `Grow: right moves to ${right}.`, vars: vars(), structures: [array([{ from: right, to: right, style: 'active' }])] })
    total += nums[right]
    frames.push({ line: LINE.add, note: `Add nums[${right}] = ${nums[right]}. total = ${total}.`, vars: vars(), structures: [array([{ from: right, to: right, style: 'active' }])] })

    while (true) {
      const ok = total >= target
      let predict
      if (ok && !askedShrink) {
        askedShrink = true
        predict = {
          prompt: `total = ${total} ≥ target ${target}. What does the window do now?`,
          options: ['Record its length, then shrink from the left', 'Keep growing to the right', 'Start a new window at right'],
          answerIndex: 0,
          explanation: 'The window is valid, so its length is a candidate. Any longer window starting at the same left is worse, so drop nums[left] and see if a shorter window still works.',
        }
      } else if (!ok && !askedGrow && askedShrink) {
        askedGrow = true
        predict = {
          prompt: `total = ${total} < target ${target}. What happens next?`,
          options: ['Grow: move right forward', 'Shrink: move left forward', 'Stop: no answer exists'],
          answerIndex: 0,
          explanation: 'The window is too small. Shrinking would only lower the sum further, so the only option is to bring in the next number on the right.',
        }
      }
      frames.push({
        line: LINE.whileCheck,
        note: ok ? `total = ${total} ≥ ${target}: this window is valid.` : `total = ${total} < ${target}: not enough yet, keep growing.`,
        vars: vars(),
        structures: [array(ok ? [{ from: left, to: right, style: 'compare' }] : [])],
        predict,
      })
      if (!ok) break
      const len = right - left + 1
      if (len < best) {
        best = len
        bestRange = [left, right]
        frames.push({ line: LINE.record, note: `Window length ${len} is the shortest so far. best = ${best}.`, vars: vars(), structures: [array([{ from: left, to: right, style: 'found' }])] })
      } else {
        frames.push({ line: LINE.record, note: `Window length ${len} doesn't beat best = ${best}.`, vars: vars(), structures: [array()] })
      }
      total -= nums[left]
      frames.push({ line: LINE.remove, note: `Drop nums[${left}] = ${nums[left]} from the sum. total = ${total}.`, vars: vars(), structures: [array([{ from: left, to: left, style: 'compare' }])] })
      left++
      frames.push({ line: LINE.shrink, note: `Shrink: left moves to ${left}.`, vars: vars(), structures: [array()] })
    }
  }
  right = null
  const result = best === Infinity ? 0 : best
  frames.push({
    line: LINE.ret,
    note: bestRange
      ? `The shortest window is nums[${bestRange[0]}..${bestRange[1]}] = [${nums.slice(bestRange[0], bestRange[1] + 1).join(', ')}], length ${result}.`
      : `No window reaches ${target}, so return 0.`,
    vars: vars(),
    structures: [array(bestRange ? [{ from: bestRange[0], to: bestRange[1], style: 'found' }] : [])],
    done: true,
    result: String(result),
  })
  return frames
}
