import type { ArrayStructure, Frame, PointerMark, RangeMark } from '../../../engine/types'
import { LINE } from './code.py'

export type RemoveDuplicatesInput = { nums: number[] }

export function trace({ nums: input }: RemoveDuplicatesInput): Frame[] {
  const nums = [...input].sort((a, b) => a - b)
  const wasSorted = nums.every((v, i) => v === input[i])
  const n = nums.length
  const frames: Frame[] = []
  let slow = 0
  let fast: number | null = null
  const asked = { differ: false, same: false }

  /** nums[0..slow] is the finished, duplicate-free prefix. */
  function array(extra: RangeMark[] = []): ArrayStructure {
    const pointers: PointerMark[] = []
    const ranges: RangeMark[] = []
    if (n > 0) {
      ranges.push({ from: 0, to: slow, style: 'window' })
      pointers.push({ name: 'slow', index: slow })
    }
    if (fast !== null && fast < n) pointers.push({ name: 'fast', index: fast })
    return { kind: 'array', id: 'nums', label: 'nums (blue = kept, no duplicates)', values: [...nums], pointers, ranges: [...ranges, ...extra] }
  }
  const vars = () => ({ slow, fast })

  frames.push({
    line: LINE.def,
    note: `${wasSorted ? '' : `Your input was sorted to [${nums.join(', ')}], because this trick needs duplicates next to each other. `}Remove duplicates in place and return how many unique values remain.`,
    vars: {},
    structures: [{ ...array(), ranges: [], pointers: [] }],
  })
  if (n === 0) {
    frames.push({ line: LINE.empty, note: 'The array is empty.', vars: {}, structures: [array()] })
    frames.push({ line: LINE.retEmpty, note: 'Nothing to keep, so return 0.', vars: {}, structures: [array()], done: true, result: '0' })
    return frames
  }
  frames.push({ line: LINE.empty, note: 'The array is not empty, so carry on.', vars: {}, structures: [{ ...array(), ranges: [], pointers: [] }] })
  frames.push({
    line: LINE.init,
    note: 'slow marks the last kept value. nums[0] is always kept, since nothing came before it.',
    vars: vars(),
    structures: [array()],
  })

  for (fast = 1; fast < n; fast++) {
    frames.push({
      line: LINE.loop,
      note: `fast moves to index ${fast} to read the next value, ${nums[fast]}.`,
      vars: vars(),
      structures: [array([{ from: fast, to: fast, style: 'active' }])],
    })
    const differ = nums[fast] !== nums[slow]
    const key = differ ? 'differ' : 'same'
    const ask = !asked[key]
    asked[key] = true
    const cmp: RangeMark[] = [
      { from: slow, to: slow, style: 'compare' },
      { from: fast, to: fast, style: 'compare' },
    ]
    frames.push({
      line: LINE.check,
      note: differ
        ? `nums[fast] = ${nums[fast]} differs from the last kept value nums[slow] = ${nums[slow]}: it's new.`
        : `nums[fast] = ${nums[fast]} equals nums[slow] = ${nums[slow]}: a duplicate.`,
      vars: vars(),
      structures: [array(cmp)],
      predict: ask
        ? {
            prompt: `nums[fast] = ${nums[fast]}, nums[slow] = ${nums[slow]}. What happens?`,
            options: ['slow moves right and the value is copied there', 'Nothing: fast just moves on'],
            answerIndex: differ ? 0 : 1,
            explanation: differ
              ? 'A new value belongs in the kept prefix, so slow makes room for it one step right and it is copied there.'
              : 'Because the array is sorted, a value equal to nums[slow] is a duplicate. fast skips it and slow stays put.',
          }
        : undefined,
    })
    if (differ) {
      slow++
      frames.push({ line: LINE.advance, note: `slow moves to ${slow}: the next free spot in the kept prefix.`, vars: vars(), structures: [array([{ from: fast, to: fast, style: 'compare' }])] })
      const overwritten = nums[slow]
      nums[slow] = nums[fast]
      frames.push({
        line: LINE.copy,
        note:
          slow === fast
            ? `Copy nums[${fast}] into nums[${slow}]. Same position, so nothing visibly changes.`
            : `Copy ${nums[fast]} into nums[${slow}] (it was ${overwritten}). The kept prefix grows to ${slow + 1} values.`,
        vars: vars(),
        structures: [array([{ from: slow, to: slow, style: 'found' }])],
      })
    }
  }
  fast = null
  frames.push({
    line: LINE.ret,
    note: `fast has read everything. The first ${slow + 1} slots hold the unique values [${nums.slice(0, slow + 1).join(', ')}]. Return ${slow + 1}.`,
    vars: { slow },
    structures: [array([{ from: 0, to: slow, style: 'found' }])],
    done: true,
    result: String(slow + 1),
  })
  return frames
}
