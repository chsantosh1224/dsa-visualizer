import type { Pattern } from '../../engine/types'
import { climbingStairs } from './climbing-stairs/problem'
import { coinChange } from './coin-change/problem'
import { lcs } from './lcs/problem'

export const dp: Pattern = {
  id: 'dp',
  title: 'Dynamic Programming',
  summary:
    'When a problem breaks into smaller versions of itself that overlap, solve each small version once and store it in a table. Fill the table in an order where every cell only needs cells already filled. Exponential brute force becomes one pass over the table.',
  whenToUse: [
    'The answer for n can be built from answers for smaller inputs',
    'Plain recursion would solve the same subproblem many times',
    'You want a count, a minimum or a maximum over many choices',
  ],
  problems: [climbingStairs, coinChange, lcs],
}
