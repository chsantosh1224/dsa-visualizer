import type { ArrayStructure, Frame, PointerMark, RangeMark } from '../../../engine/types'
import { LINE } from './code.py'

export type TwoPointersInput = { nums: number[]; target: number }

export function trace({ nums: input, target }: TwoPointersInput): Frame[] {
  const nums = [...input].sort((a, b) => a - b)
  const n = nums.length
  const frames: Frame[] = []
  const wasSorted = nums.every((v, i) => v === input[i])
  let askedTooBig = false
  let askedTooSmall = false

  /** Everything outside [l, r] has been ruled out. */
  function array(l: number | null, r: number | null, extra: RangeMark[] = []): ArrayStructure {
    const pointers: PointerMark[] = []
    const ranges: RangeMark[] = []
    if (l !== null && l >= 0 && l < n) pointers.push({ name: 'l', index: l })
    if (r !== null && r >= 0 && r < n) pointers.push({ name: 'r', index: r })
    if (l !== null && l > 0) ranges.push({ from: 0, to: Math.min(l, n) - 1, style: 'eliminated' })
    if (r !== null && r < n - 1) ranges.push({ from: Math.max(r, -1) + 1, to: n - 1, style: 'eliminated' })
    return { kind: 'array', id: 'nums', label: 'nums', values: nums, pointers, ranges: [...ranges, ...extra] }
  }

  const sortNote = wasSorted
    ? 'The array is already sorted, which is what makes two pointers work.'
    : `Two pointers needs a sorted array, so your input was sorted to [${nums.join(', ')}].`
  frames.push({
    line: LINE.def,
    note: `${sortNote} Goal: find two numbers that add up to ${target}.`,
    vars: { target },
    structures: [array(null, null)],
  })

  let l = 0
  let r = n - 1
  frames.push({
    line: LINE.init,
    note:
      n < 2
        ? `There ${n === 1 ? 'is only one number' : 'are no numbers'}, so there can't be a pair. Still, set up l = 0 and r = ${r}.`
        : `Start l at the smallest value (index 0) and r at the largest (index ${r}).`,
    vars: { target, l, r },
    structures: [array(l, r)],
  })

  while (true) {
    if (!(l < r)) {
      frames.push({
        line: LINE.loop,
        note:
          n < 2
            ? `l < r is ${l} < ${r}: false. The loop never runs.`
            : `l and r have met (l = ${l}, r = ${r}). Every pair has been ruled out.`,
        vars: { target, l, r },
        structures: [array(l, r)],
      })
      break
    }
    frames.push({
      line: LINE.loop,
      note: `l < r (${l} < ${r}), so there are still pairs to check.`,
      vars: { target, l, r },
      structures: [array(l, r)],
    })

    const s = nums[l] + nums[r]
    const compare: RangeMark[] = [
      { from: l, to: l, style: 'compare' },
      { from: r, to: r, style: 'compare' },
    ]
    frames.push({
      line: LINE.sum,
      note: `Add the two ends: nums[${l}] + nums[${r}] = ${nums[l]} + ${nums[r]} = ${s}.`,
      vars: { target, l, r, s },
      structures: [array(l, r, compare)],
    })

    if (s === target) {
      frames.push({
        line: LINE.checkEqual,
        note: `${s} == ${target}? Yes!`,
        vars: { target, l, r, s },
        structures: [array(l, r, compare)],
      })
      frames.push({
        line: LINE.returnFound,
        note: `Found it: ${nums[l]} + ${nums[r]} = ${target}. Return the indices [${l}, ${r}].`,
        vars: { target, l, r, s },
        structures: [array(l, r, [{ from: l, to: l, style: 'found' }, { from: r, to: r, style: 'found' }])],
        done: true,
        result: `[${l}, ${r}]`,
      })
      return frames
    }

    const tooSmall = s < target
    // Ask once for each direction, so predict mode stays engaging rather than repetitive.
    const ask = tooSmall ? !askedTooSmall : !askedTooBig
    if (tooSmall) askedTooSmall = true
    else askedTooBig = true
    frames.push({
      line: LINE.checkEqual,
      note: `${s} == ${target}? No, so this pair isn't the answer.`,
      vars: { target, l, r, s },
      structures: [array(l, r, compare)],
      predict: ask
        ? {
            prompt: `${s} vs target ${target}: the sum is too ${tooSmall ? 'small' : 'big'}. Which pointer moves?`,
            options: ['l moves right', 'r moves left'],
            answerIndex: tooSmall ? 0 : 1,
            explanation: tooSmall
              ? `We need a bigger sum. The array is sorted, so moving l right is the only way to pick a bigger number.`
              : `We need a smaller sum. The array is sorted, so moving r left is the only way to pick a smaller number.`,
          }
        : undefined,
    })

    if (tooSmall) {
      frames.push({
        line: LINE.checkLess,
        note: `${nums[l]} + ${nums[r]} = ${s} < ${target} → sum too small, move l right.`,
        vars: { target, l, r, s },
        structures: [array(l, r, compare)],
      })
      const old = l
      l += 1
      frames.push({
        line: LINE.moveLeft,
        note: `l moves to index ${l}. nums[${old}] = ${nums[old]} is ruled out: even with the largest remaining number it was too small.`,
        vars: { target, l, r, s },
        structures: [array(l, r)],
      })
    } else {
      frames.push({
        line: LINE.checkLess,
        note: `${nums[l]} + ${nums[r]} = ${s} > ${target} → sum too big, move r left.`,
        vars: { target, l, r, s },
        structures: [array(l, r, compare)],
      })
      const old = r
      r -= 1
      frames.push({
        line: LINE.moveRight,
        note: `r moves to index ${r}. nums[${old}] = ${nums[old]} is ruled out: even with the smallest remaining number it was too big.`,
        vars: { target, l, r, s },
        structures: [array(l, r)],
      })
    }
  }

  frames.push({
    line: LINE.returnNone,
    note: `No two numbers add up to ${target}, so return None.`,
    vars: { target, l, r },
    structures: [array(null, null, n > 0 ? [{ from: 0, to: n - 1, style: 'eliminated' }] : [])],
    done: true,
    result: 'None',
  })
  return frames
}
