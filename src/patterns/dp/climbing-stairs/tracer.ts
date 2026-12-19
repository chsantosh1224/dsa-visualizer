import type { ArrayStructure, Frame, RangeMark } from '../../../engine/types'
import { valuePredict } from '../shared'
import { LINE } from './code.py'

export type ClimbingStairsInput = { n: number }

export function trace({ n }: ClimbingStairsInput): Frame[] {
  const frames: Frame[] = []
  const dp = Array.from({ length: n + 1 }, () => 0)
  let filled = -1
  let i: number | null = null
  let predicts = 0

  function array(extra: RangeMark[] = []): ArrayStructure {
    return {
      kind: 'array',
      id: 'dp',
      label: 'dp[i] = number of ways to reach step i (teal = filled in)',
      values: [...dp],
      pointers: i !== null ? [{ name: 'i', index: i }] : [],
      ranges: [...(filled >= 0 ? [{ from: 0, to: filled, style: 'visited' as const }] : []), ...extra],
    }
  }
  const at = (k: number, style: RangeMark['style']): RangeMark => ({ from: k, to: k, style })
  const vars = () => ({ n, i })

  frames.push({
    line: LINE.def,
    note: `Climb ${n} steps taking 1 or 2 at a time. How many different ways? Trying every sequence explodes, but every way to reach step i ends with a 1-step from i-1 or a 2-step from i-2. So each answer is built from two smaller answers, computed once and stored.`,
    vars: { n },
    structures: [array()],
  })
  frames.push({ line: LINE.init, note: `dp has a slot for every step 0..${n}.`, vars: vars(), structures: [array()] })
  dp[0] = 1
  filled = 0
  frames.push({ line: LINE.base, note: 'Base case: there is exactly 1 way to be at step 0: do nothing.', vars: vars(), structures: [array([at(0, 'found')])] })

  for (let k = 1; k <= n; k++) {
    i = k
    const expected = dp[k - 1] + (k >= 2 ? dp[k - 2] : 0)
    const ask = k >= 3 && predicts < 2 && (k === 3 || k === n)
    if (ask) predicts++
    frames.push({
      line: LINE.loop,
      note: `Fill dp[${k}].`,
      vars: vars(),
      structures: [array([at(k, 'active')])],
      predict: ask
        ? valuePredict(
            `dp[${k - 1}] = ${dp[k - 1]} and dp[${k - 2}] = ${dp[k - 2]}. What is dp[${k}]?`,
            expected,
            [Math.max(dp[k - 1], dp[k - 2]), expected + 1, dp[k - 1] * dp[k - 2]],
            `Every way to reach step ${k} ends with a single step (from ${k - 1}: ${dp[k - 1]} ways) or a double step (from ${k - 2}: ${dp[k - 2]} ways). Add them: ${expected}.`,
            k,
          )
        : undefined,
    })
    dp[k] = dp[k - 1]
    frames.push({
      line: LINE.one,
      note: `Ways ending with a 1-step: every way to reach step ${k - 1}, so dp[${k}] = ${dp[k - 1]}.`,
      vars: vars(),
      structures: [array([at(k - 1, 'compare'), at(k, 'active')])],
    })
    if (k < 2) {
      frames.push({ line: LINE.check, note: 'i < 2, so a 2-step can\'t land here.', vars: vars(), structures: [array([at(k, 'active')])] })
      filled = k
      continue
    }
    frames.push({ line: LINE.check, note: 'i ≥ 2, so a 2-step from i-2 can land here too.', vars: vars(), structures: [array([at(k, 'active')])] })
    dp[k] += dp[k - 2]
    filled = k
    frames.push({
      line: LINE.two,
      note: `Add the ways ending with a 2-step: dp[${k}] = ${dp[k - 1]} + ${dp[k - 2]} = ${dp[k]}.`,
      vars: vars(),
      structures: [array([at(k - 1, 'compare'), at(k - 2, 'compare'), at(k, 'found')])],
    })
  }
  i = null
  frames.push({
    line: LINE.ret,
    note: `There are ${dp[n]} ways to climb ${n} steps. Each dp cell was computed once: O(n) instead of exponential.`,
    vars: vars(),
    structures: [array([at(n, 'found')])],
    done: true,
    result: String(dp[n]),
  })
  return frames
}
