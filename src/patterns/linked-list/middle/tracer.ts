import type { Frame } from '../../../engine/types'
import { listStructure, nextIndex } from '../shared'
import { LINE } from './code.py'

export type MiddleInput = { values: number[] }

export function trace({ values }: MiddleInput): Frame[] {
  const n = values.length
  const frames: Frame[] = []
  const at = (i: number | null) => (i === null ? 'None' : `node ${i} (${values[i]})`)
  let slow: number | null = n ? 0 : null
  let fast: number | null = n ? 0 : null
  const view = () => [listStructure(values, { pointers: { slow, fast } })]
  const vars = () => ({ slow: slow === null ? null : values[slow], fast: fast === null ? null : values[fast] })

  frames.push({
    line: LINE.def,
    note: "Find the middle node without counting the list first. A linked list can only be walked one node at a time, so we can't jump to index n // 2.",
    vars: {},
    structures: [listStructure(values)],
  })
  frames.push({
    line: LINE.init,
    note: n ? 'Both pointers start at the head. fast will take 2 steps each round, slow just 1.' : 'The list is empty: head is None.',
    vars: vars(),
    structures: view(),
    predict:
      n >= 3
        ? {
            prompt: 'fast moves 2 steps for every 1 step of slow. When fast reaches the end, where is slow?',
            options: ['In the middle', 'One third of the way along', 'At the end too'],
            answerIndex: 0,
            explanation: 'slow has always covered exactly half the distance fast has. When fast has covered the whole list, slow is halfway.',
          }
        : undefined,
  })

  while (true) {
    const fastNext = fast === null ? null : nextIndex(fast, n, -1)
    if (fast === null || fastNext === null) {
      frames.push({
        line: LINE.loop,
        note: fast === null ? 'fast is None: it has run off the end.' : `fast is on the last node, so fast.next is None. It can't take two more steps.`,
        vars: vars(),
        structures: view(),
      })
      break
    }
    frames.push({ line: LINE.loop, note: 'fast and fast.next both exist, so take another round.', vars: vars(), structures: view() })
    slow = nextIndex(slow!, n, -1)
    frames.push({ line: LINE.slow, note: `slow steps once, to ${at(slow)}.`, vars: vars(), structures: view() })
    fast = nextIndex(fastNext, n, -1)
    frames.push({ line: LINE.fast, note: `fast steps twice, to ${at(fast)}.`, vars: vars(), structures: view() })
  }

  frames.push({
    line: LINE.ret,
    note:
      slow === null
        ? 'Return None.'
        : `slow is at ${at(slow)}: the middle of ${n} nodes.${n % 2 === 0 ? ' With an even count there are two middles; this returns the second.' : ''}`,
    vars: vars(),
    structures: [listStructure(values, { pointers: { slow }, marks: slow === null ? [] : [[slow, 'found']] })],
    done: true,
    result: slow === null ? 'None' : `node ${slow} (value ${values[slow]})`,
  })
  return frames
}
