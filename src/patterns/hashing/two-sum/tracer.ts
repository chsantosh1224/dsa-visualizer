import type { ArrayStructure, Frame, MapStructure, RangeMark, Structure } from '../../../engine/types'
import { LINE } from './code.py'

export type TwoSumInput = { nums: number[]; target: number }

export function trace({ nums, target }: TwoSumInput): Frame[] {
  const frames: Frame[] = []
  const seen = new Map<number, number>() // value -> index
  let i: number | null = null
  const asked = { yes: false, no: false }

  function structures(extra: RangeMark[] = [], highlightKey?: number): Structure[] {
    const ranges: RangeMark[] = i !== null && i > 0 ? [{ from: 0, to: i - 1, style: 'visited' }] : []
    const a: ArrayStructure = { kind: 'array', id: 'nums', label: 'nums (teal = already stored in seen)', values: nums, pointers: i !== null ? [{ name: 'i', index: i }] : [], ranges: [...ranges, ...extra] }
    const m: MapStructure = {
      kind: 'map',
      id: 'seen',
      label: 'seen (value → index)',
      entries: [...seen].map(([v, idx]) => [String(v), idx]),
      highlightKey: highlightKey === undefined ? undefined : String(highlightKey),
    }
    return [a, m]
  }

  frames.push({
    line: LINE.def,
    note: `Find two numbers that add up to ${target}. The array is not sorted, so instead of two pointers, remember every number we pass in a hash map: looking one up is O(1).`,
    vars: { target },
    structures: structures(),
  })
  frames.push({ line: LINE.init, note: 'seen maps each value we have passed to its index.', vars: { target }, structures: structures() })

  for (let k = 0; k < nums.length; k++) {
    i = k
    const x = nums[k]
    frames.push({ line: LINE.loop, note: `Look at nums[${k}] = ${x}.`, vars: { target, i, x }, structures: structures([{ from: k, to: k, style: 'active' }]) })
    const need = target - x
    const has = seen.has(need)
    const key = has ? 'yes' : 'no'
    const ask = !asked[key] && (has || k > 0)
    if (ask) asked[key] = true
    frames.push({
      line: LINE.need,
      note: `To reach ${target}, ${x} needs a partner of ${target} - ${x} = ${need}.`,
      vars: { target, i, x, need },
      structures: structures([{ from: k, to: k, style: 'active' }]),
      predict: ask
        ? {
            prompt: `seen holds {${[...seen.keys()].join(', ')}}. Is ${need} in seen?`,
            options: [`Yes: return its index and ${k}`, `No: store ${x} and move on`],
            answerIndex: has ? 0 : 1,
            explanation: has
              ? `${need} appeared earlier at index ${seen.get(need)}. One O(1) lookup found the pair, no inner loop needed.`
              : `${need} hasn't appeared yet. Maybe it comes later, so store ${x} in case a later number needs it.`,
          }
        : undefined,
    })
    if (has) {
      const j = seen.get(need)!
      frames.push({ line: LINE.check, note: `${need} is in seen, at index ${j}!`, vars: { target, i, x, need }, structures: structures([{ from: j, to: j, style: 'compare' }, { from: k, to: k, style: 'compare' }], need) })
      frames.push({
        line: LINE.found,
        note: `nums[${j}] + nums[${k}] = ${need} + ${x} = ${target}. Return [${j}, ${k}].`,
        vars: { target, i, x, need },
        structures: structures([{ from: j, to: j, style: 'found' }, { from: k, to: k, style: 'found' }], need),
        done: true,
        result: `[${j}, ${k}]`,
      })
      return frames
    }
    frames.push({ line: LINE.check, note: `${need} is not in seen.`, vars: { target, i, x, need }, structures: structures([{ from: k, to: k, style: 'active' }]) })
    const overwrite = seen.has(x)
    seen.set(x, k)
    frames.push({
      line: LINE.store,
      note: overwrite ? `Store seen[${x}] = ${k} (replacing the older index; either works).` : `Store seen[${x}] = ${k}, so a later number that needs ${x} finds it instantly.`,
      vars: { target, i, x, need },
      structures: structures([], x),
    })
  }
  i = null
  frames.push({ line: LINE.none, note: `No two numbers add up to ${target}. Return None.`, vars: { target }, structures: structures(), done: true, result: 'None' })
  return frames
}
