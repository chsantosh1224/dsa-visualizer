import type { ArrayStructure, Frame, ListStructure, RangeMark, Structure } from '../../../engine/types'
import { valuePredict } from '../shared'
import { LINE } from './code.py'

export type CoinChangeInput = { coins: number[]; amount: number }

/** Final dp table, used to phrase predictions before the cells are filled. */
function solve(coins: number[], amount: number) {
  const dp = [0, ...Array(amount).fill(Infinity)]
  for (let a = 1; a <= amount; a++) for (const c of coins) if (c <= a) dp[a] = Math.min(dp[a], dp[a - c] + 1)
  return dp
}

export function trace({ coins: input, amount }: CoinChangeInput): Frame[] {
  const coins = [...new Set(input)]
  const frames: Frame[] = []
  const dp: number[] = [0, ...Array(amount).fill(Infinity)]
  const final = solve(coins, amount)
  let a: number | null = null
  let coin: number | null = null
  let filled = 0
  let predicts = 0
  const show = (v: number) => (v === Infinity ? '∞' : v)

  function structures(extra: RangeMark[] = []): Structure[] {
    const arr: ArrayStructure = {
      kind: 'array',
      id: 'dp',
      label: 'dp[a] = fewest coins that make amount a (∞ = impossible so far)',
      values: dp.map(show),
      pointers: a !== null ? [{ name: 'a', index: a }] : [],
      ranges: [{ from: 0, to: filled, style: 'visited' }, ...extra],
    }
    const c: ListStructure = { kind: 'list', id: 'coins', label: 'coins', items: coins.map(String), highlight: coin !== null ? [coins.indexOf(coin)] : [] }
    return [c, arr]
  }
  const at = (k: number, style: RangeMark['style']): RangeMark => ({ from: k, to: k, style })
  const vars = () => ({ amount, a, c: coin })

  frames.push({
    line: LINE.def,
    note: `Make ${amount} from coins [${coins.join(', ')}] using as few coins as possible. Greedy (biggest coin first) can fail, so solve every smaller amount first: the best way to make a uses one last coin c plus the best way to make a - c.`,
    vars: { amount },
    structures: structures(),
  })
  frames.push({ line: LINE.init, note: 'dp[0] = 0: zero coins make 0. Every other amount starts as ∞ (not reachable yet).', vars: vars(), structures: structures([at(0, 'found')]) })

  for (let k = 1; k <= amount; k++) {
    a = k
    coin = null
    const usable = coins.filter((c) => c <= k && final[k - c] !== Infinity)
    const ask = predicts < 2 && usable.length >= 2 && final[k] !== Infinity
    if (ask) predicts++
    frames.push({
      line: LINE.loop,
      note: `Find dp[${k}]: try each coin as the last one.`,
      vars: vars(),
      structures: structures([at(k, 'active')]),
      predict: ask
        ? valuePredict(
            `Making ${k}: ${usable.map((c) => `dp[${k - c}] = ${final[k - c]}`).join(', ')}. What will dp[${k}] be?`,
            final[k],
            [final[k] + 1, final[k] - 1, final[k] + 2],
            `Pick the cheapest: 1 + min(${usable.map((c) => final[k - c]).join(', ')}) = ${final[k]}.`,
            k,
          )
        : undefined,
    })
    for (const c of coins) {
      coin = c
      if (c > k) {
        frames.push({ line: LINE.check, note: `Coin ${c} is bigger than ${k}: it can't be used.`, vars: vars(), structures: structures([at(k, 'active')]) })
        continue
      }
      const cand = dp[k - c] + 1
      const better = cand < dp[k]
      frames.push({
        line: LINE.check,
        note:
          dp[k - c] === Infinity
            ? `Last coin ${c} leaves ${k - c}, which can't be made (dp[${k - c}] = ∞).`
            : `Last coin ${c}: dp[${k - c}] + 1 = ${dp[k - c]} + 1 = ${cand}, vs the current dp[${k}] = ${show(dp[k])}. ${better ? 'Better!' : 'Not better.'}`,
        vars: vars(),
        structures: structures([at(k - c, 'compare'), at(k, 'active')]),
      })
      if (!better) continue
      dp[k] = cand
      frames.push({ line: LINE.update, note: `dp[${k}] = ${cand}.`, vars: vars(), structures: structures([at(k - c, 'compare'), at(k, 'found')]) })
    }
    filled = k
  }
  a = null
  coin = null
  const result = dp[amount] === Infinity ? -1 : dp[amount]
  frames.push({
    line: LINE.ret,
    note: result === -1 ? `${amount} can't be made from these coins. Return -1.` : `The fewest coins that make ${amount} is ${result}.`,
    vars: vars(),
    structures: structures([at(amount, 'found')]),
    done: true,
    result: String(result),
  })
  return frames
}
