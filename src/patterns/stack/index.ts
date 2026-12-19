import type { Pattern } from '../../engine/types'
import { dailyTemperatures } from './daily-temperatures/problem'
import { validParentheses } from './valid-parentheses/problem'

export const stack: Pattern = {
  id: 'stack',
  title: 'Stack',
  summary:
    'A stack is last in, first out: you only touch the top. It fits whenever the most recent unfinished thing must be resolved first, like nested brackets. A monotonic stack keeps its values in order, so each new item can settle everything it beats in one sweep.',
  whenToUse: [
    'Things nest, and the latest opened must close first',
    'You need the next greater / smaller element for each item',
    'You must undo or match things in reverse order',
  ],
  problems: [validParentheses, dailyTemperatures],
}
