import type { Pattern } from '../../engine/types'
import { nQueens } from './n-queens/problem'
import { permutations } from './permutations/problem'
import { subsets } from './subsets/problem'

export const backtracking: Pattern = {
  id: 'backtracking',
  title: 'Backtracking',
  summary:
    'Build an answer one choice at a time. After exploring everything that follows a choice, undo it and try the next one. Skip a choice as soon as it breaks a rule (pruning) so dead ends are abandoned early. Every backtracking solution is choose → explore → un-choose.',
  whenToUse: [
    'You need all combinations, subsets, orderings or arrangements',
    'Choices are made step by step and some can be ruled out early',
    'The input is small (the number of answers grows very fast)',
  ],
  problems: [subsets, permutations, nQueens],
}
