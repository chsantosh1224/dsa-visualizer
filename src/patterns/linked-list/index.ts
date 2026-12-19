import type { Pattern } from '../../engine/types'
import { cycle } from './cycle/problem'
import { middle } from './middle/problem'

export const linkedList: Pattern = {
  id: 'linked-list',
  title: 'Linked List (fast/slow)',
  summary:
    'Walk a linked list with two pointers moving at different speeds. Because fast covers twice the ground, it reveals things you would otherwise need a count or extra memory for: where the middle is, or whether the list loops back on itself.',
  whenToUse: [
    'You can only move forward one node at a time',
    'You need the middle, or a node k from the end, in one pass',
    'You must detect a cycle without extra memory',
  ],
  problems: [middle, cycle],
}
