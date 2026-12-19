import type { Frame, MarkStyle, Structure, VarValue } from '../../../engine/types'
import { heapArray, heapTree, siftDown, siftUp } from '../shared'
import { LINE } from './code.py'

export type LastStoneInput = { stones: number[] }

const maxFirst = (a: number, b: number) => a > b

export function trace({ stones }: LastStoneInput): Frame[] {
  const frames: Frame[] = []
  // Python's heapq is a min-heap, so the code stores negatives. We draw the real weights as a max-heap.
  const heap = [...stones]
  let x: number | null = null
  let y: number | null = null
  const asked = { round: false, smash: false }

  const structures = (marks: [number, MarkStyle][] = []): Structure[] => [
    heapTree(heap, marks, 'max-heap of stone weights (heaviest on top)'),
    heapArray(heap, marks),
  ]
  const vars = (): Record<string, VarValue> => ({ y, x, 'len(heap)': heap.length })
  const sinkFrames = (line: number) => (kind: 'swap' | 'stop', at: number, other: number | null) => {
    if (kind === 'swap')
      frames.push({ line, note: `${heap[at]} < its heavier child ${heap[other!]}: swap. ${heap[at]} sinks to index ${at}.`, vars: vars(), structures: structures([[at, 'active'], [other!, 'compare']]) })
    else
      frames.push({ line, note: `${heap[at]} is at least as heavy as its children: it settles at index ${at}.`, vars: vars(), structures: structures([[at, 'found']]) })
  }

  frames.push({
    line: LINE.def,
    note: 'Each round, smash the two heaviest stones. Equal stones both vanish; otherwise the difference goes back. A max-heap hands us the heaviest stone in O(log n) every time.',
    vars: {},
    structures: [heapTree([], [], 'max-heap of stone weights (heaviest on top)'), heapArray([], [])],
  })
  frames.push({
    line: LINE.negate,
    note: "Python's heapq only makes min-heaps, so the code stores negative weights: the most negative is the heaviest. The picture shows the real weights.",
    vars: {},
    structures: structures(),
  })
  for (let i = (heap.length >> 1) - 1; i >= 0; i--) {
    frames.push({ line: LINE.heapify, note: `heapify works bottom-up: let ${heap[i]} (index ${i}) sink below any heavier child.`, vars: vars(), structures: structures([[i, 'active']]) })
    siftDown(heap, i, maxFirst, sinkFrames(LINE.heapify))
  }
  frames.push({ line: LINE.heapify, note: heap.length ? `Heap ready: the heaviest stone, ${heap[0]}, is on top.` : 'No stones.', vars: vars(), structures: structures(heap.length ? [[0, 'found']] : []) })

  /** Pop the heaviest, frame by frame. */
  function pop(line: number, name: string) {
    const top = heap[0]
    const last = heap.pop()!
    if (heap.length) heap[0] = last
    if (name === 'y') y = top
    else x = top
    frames.push({
      line,
      note: heap.length ? `Pop the heaviest: ${name} = ${top}. Move ${last} to the top and let it sink.` : `Pop the heaviest: ${name} = ${top}.`,
      vars: vars(),
      structures: structures(heap.length ? [[0, 'active']] : []),
    })
    if (heap.length) siftDown(heap, 0, maxFirst, sinkFrames(line))
  }

  while (true) {
    const more = heap.length > 1
    const ask = more && !asked.round
    if (ask) asked.round = true
    frames.push({
      line: LINE.loop,
      note: more ? `${heap.length} stones left: smash again.` : heap.length ? 'Only one stone left. Stop.' : 'No stones left. Stop.',
      vars: vars(),
      structures: structures(),
      predict: ask
        ? {
            prompt: 'Which two stones get smashed this round?',
            options: ['The two heaviest', 'The two lightest', 'The first two in the list'],
            answerIndex: 0,
            explanation: `The rules always smash the two heaviest. In a max-heap the heaviest is on top, so popping twice gives them: ${heap[0]} first, then the next heaviest.`,
          }
        : undefined,
    })
    if (!more) break
    x = null
    y = null
    pop(LINE.popY, 'y')
    pop(LINE.popX, 'x')
    const diff = y! - x!
    const askSmash = !asked.smash
    asked.smash = true
    frames.push({
      line: LINE.check,
      note: `Smash ${y} and ${x}.`,
      vars: vars(),
      structures: structures(),
      predict: askSmash
        ? {
            prompt: `y = ${y}, x = ${x}. What goes back into the heap?`,
            options: diff ? [`A stone of weight ${diff}`, 'Nothing', `Both stones`] : ['Nothing', `A stone of weight ${y}`, 'Both stones'],
            answerIndex: 0,
            explanation: diff ? `The stones differ, so the heavier one survives with weight ${y} - ${x} = ${diff}.` : 'Equal stones destroy each other: nothing goes back.',
          }
        : undefined,
    })
    if (!diff) {
      frames.push({ line: LINE.check, note: `x == y: both stones are destroyed.`, vars: vars(), structures: structures() })
      continue
    }
    heap.push(diff)
    const end = heap.length - 1
    frames.push({ line: LINE.push, note: `Push the leftover stone, ${y} - ${x} = ${diff}, at the end and let it rise.`, vars: vars(), structures: structures([[end, 'active']]) })
    siftUp(heap, end, maxFirst, (kind, at, other) => {
      if (kind === 'swap')
        frames.push({ line: LINE.push, note: `${heap[at]} > its parent ${heap[other!]}: swap. ${heap[at]} rises to index ${at}.`, vars: vars(), structures: structures([[at, 'active'], [other!, 'compare']]) })
      else if (end > 0)
        frames.push({ line: LINE.push, note: other === null ? `${heap[at]} reached the top.` : `${heap[at]} ≤ its parent ${heap[other]}: it stays.`, vars: vars(), structures: structures([[at, 'found']]) })
    })
  }
  const result = heap.length ? heap[0] : 0
  frames.push({
    line: LINE.ret,
    note: heap.length ? `The last stone weighs ${result}.` : 'Every stone was destroyed, so return 0.',
    vars: vars(),
    structures: structures(heap.length ? [[0, 'found']] : []),
    done: true,
    result: String(result),
  })
  return frames
}
