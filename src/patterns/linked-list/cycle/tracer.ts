import type { Frame, MarkStyle } from '../../../engine/types'
import { listStructure, nextIndex } from '../shared'
import { LINE } from './code.py'

export type CycleInput = { values: number[]; pos: number }

export function trace({ values, pos }: CycleInput): Frame[] {
  const n = values.length
  const cycleAt = pos >= 0 && pos < n ? pos : -1
  const frames: Frame[] = []
  const at = (i: number | null) => (i === null ? 'None' : `node ${i} (${values[i]})`)
  let slow: number | null = n ? 0 : null
  let fast: number | null = n ? 0 : null
  const view = (marks: [number, MarkStyle][] = []) => [
    listStructure(values, { cycleAt, pointers: { slow, fast }, marks, label: cycleAt >= 0 ? `linked list (the last node points back to node ${cycleAt})` : 'linked list' }),
  ]
  const vars = () => ({ slow: slow === null ? null : values[slow], fast: fast === null ? null : values[fast] })

  frames.push({
    line: LINE.def,
    note: 'Does following next pointers ever loop back? Remembering every visited node would need O(n) memory. Floyd\'s trick uses two pointers and O(1) memory.',
    vars: {},
    structures: view(),
  })
  frames.push({
    line: LINE.init,
    note: n ? 'Both start at the head. slow moves 1 step per round, fast moves 2.' : 'The list is empty.',
    vars: vars(),
    structures: view(),
    predict:
      cycleAt >= 0
        ? {
            prompt: 'If there is a cycle, fast keeps running around it. Will fast ever land on the same node as slow?',
            options: ['Yes: inside the loop it gains 1 step per round, so it must catch slow', 'Not always: it could keep jumping over slow'],
            answerIndex: 0,
            explanation: 'Once both are in the loop, the gap between them shrinks by exactly 1 each round (fast +2, slow +1). A gap that shrinks by 1 must hit 0, so fast can never skip past slow.',
          }
        : undefined,
  })

  let rounds = 0
  while (true) {
    const fastNext = fast === null ? null : nextIndex(fast, n, cycleAt)
    if (fast === null || fastNext === null) {
      frames.push({
        line: LINE.loop,
        note: fast === null ? 'fast reached None: the list has an end.' : 'fast is on the last node and its next is None: the list has an end.',
        vars: vars(),
        structures: view(),
        predict: {
          prompt: `fast found the end of the list. Is there a cycle?`,
          options: ['No: a list with a cycle never ends', "Can't tell yet: keep looping"],
          answerIndex: 0,
          explanation: 'Every node in a cyclic list has a next node, so fast could never run out of nodes. Reaching None proves there is no cycle.',
        },
      })
      break
    }
    frames.push({ line: LINE.loop, note: rounds === 0 ? 'fast can take two steps, so start a round.' : 'fast still has nodes ahead. Another round.', vars: vars(), structures: view() })
    slow = nextIndex(slow!, n, cycleAt)
    frames.push({ line: LINE.slow, note: `slow steps once, to ${at(slow)}.`, vars: vars(), structures: view() })
    fast = nextIndex(fastNext, n, cycleAt)
    frames.push({ line: LINE.fast, note: `fast steps twice, to ${at(fast)}.`, vars: vars(), structures: view() })
    rounds++
    if (slow === fast) {
      frames.push({ line: LINE.check, note: `slow and fast are both at ${at(slow)}!`, vars: vars(), structures: view([[slow!, 'found']]) })
      frames.push({
        line: LINE.yes,
        note: `They met after ${rounds} round${rounds > 1 ? 's' : ''}. Two pointers on a list with an end can never meet, so there is a cycle. Return True.`,
        vars: vars(),
        structures: view([[slow!, 'found']]),
        done: true,
        result: 'True',
      })
      return frames
    }
    frames.push({ line: LINE.check, note: `slow is at ${at(slow)}, fast at ${at(fast)}: not the same node.`, vars: vars(), structures: view() })
  }
  frames.push({ line: LINE.no, note: 'No cycle. Return False.', vars: vars(), structures: view(), done: true, result: 'False' })
  return frames
}
