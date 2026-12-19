import type { ArrayStructure, Frame, PointerMark, RangeMark } from '../../../engine/types'
import { LINE } from './code.py'

export type MaxSumKInput = { nums: number[]; k: number }

export function trace({ nums, k }: MaxSumKInput): Frame[] {
  const n = nums.length
  const frames: Frame[] = []
  let asked = false

  function array(from: number | null, to: number | null, extra: RangeMark[] = []): ArrayStructure {
    const pointers: PointerMark[] = []
    const ranges: RangeMark[] = []
    if (from !== null && to !== null) {
      ranges.push({ from, to, style: 'window' })
      pointers.push({ name: 'left', index: from }, { name: 'right', index: to })
    }
    return { kind: 'array', id: 'nums', label: 'nums', values: nums, pointers, ranges: [...ranges, ...extra] }
  }

  frames.push({
    line: LINE.def,
    note: `Find the largest sum of any ${k} numbers in a row.`,
    vars: { k },
    structures: [array(null, null)],
  })
  if (k <= 0 || k > n) {
    frames.push({
      line: LINE.guard,
      note: k <= 0 ? `k = ${k}: a window needs at least one number.` : `k = ${k} but there are only ${n} numbers, so no window of that size fits.`,
      vars: { k },
      structures: [array(null, null)],
    })
    frames.push({ line: LINE.retNone, note: 'Return None.', vars: { k }, structures: [array(null, null)], done: true, result: 'None' })
    return frames
  }
  frames.push({ line: LINE.guard, note: `k = ${k} fits in ${n} numbers.`, vars: { k }, structures: [array(null, null)] })

  let window = nums.slice(0, k).reduce((a, b) => a + b, 0)
  frames.push({
    line: LINE.first,
    note: `Add up the first window, nums[0..${k - 1}]: ${nums.slice(0, k).join(' + ')} = ${window}. This is the only time we add k numbers.`,
    vars: { k, window },
    structures: [array(0, k - 1)],
  })
  let best = window
  let bestFrom = 0
  frames.push({ line: LINE.best, note: `best starts as ${best}.`, vars: { k, window, best }, structures: [array(0, k - 1, [{ from: 0, to: k - 1, style: 'found' }])] })

  for (let right = k; right < n; right++) {
    const left = right - k + 1
    const out = right - k
    frames.push({
      line: LINE.loop,
      note: `Slide the window one step: ${nums[right]} (index ${right}) comes in and ${nums[out]} (index ${out}) drops out.`,
      vars: { k, window, best, right },
      structures: [array(out, right - 1, [{ from: right, to: right, style: 'active' }])],
      predict: asked
        ? undefined
        : {
            prompt: 'How do we get the new window sum without adding up all k numbers again?',
            options: ['window += nums[right] - nums[right - k]', 'window = sum(nums[right - k + 1 : right + 1])', 'window += nums[right]'],
            answerIndex: 0,
            explanation: `Only two numbers change: one enters and one leaves. Adjusting by those two is O(1) per step instead of O(k).`,
          },
    })
    asked = true
    const old = window
    window += nums[right] - nums[out]
    frames.push({
      line: LINE.slide,
      note: `window = ${old} + ${nums[right]} - ${nums[out]} = ${window}.`,
      vars: { k, window, best, right },
      structures: [array(left, right, [{ from: right, to: right, style: 'active' }, { from: out, to: out, style: 'compare' }])],
    })
    if (window > best) {
      best = window
      bestFrom = left
      frames.push({ line: LINE.updateBest, note: `${window} beats the old best. best = ${best}.`, vars: { k, window, best, right }, structures: [array(left, right, [{ from: left, to: right, style: 'found' }])] })
    } else {
      frames.push({ line: LINE.updateBest, note: `${window} doesn't beat best = ${best}.`, vars: { k, window, best, right }, structures: [array(left, right)] })
    }
  }

  frames.push({
    line: LINE.ret,
    note: `The best window is nums[${bestFrom}..${bestFrom + k - 1}] = [${nums.slice(bestFrom, bestFrom + k).join(', ')}], sum ${best}.`,
    vars: { k, window, best },
    structures: [array(null, null, [{ from: bestFrom, to: bestFrom + k - 1, style: 'found' }])],
    done: true,
    result: String(best),
  })
  return frames
}
