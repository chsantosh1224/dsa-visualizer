import type { ArrayStructure, Frame, MarkStyle, Structure } from '../../../engine/types'
import { heapArray, heapTree, siftDown, siftUp } from '../shared'
import { LINE } from './code.py'

export type KthLargestInput = { nums: number[]; k: number }

const minFirst = (a: number, b: number) => a < b

export function trace({ nums, k }: KthLargestInput): Frame[] {
  const frames: Frame[] = []
  const heap: number[] = []
  let xi: number | null = null
  const asked = { sift: false, pop: false }

  function structures(marks: [number, MarkStyle][] = []): Structure[] {
    const a: ArrayStructure = { kind: 'array', id: 'nums', label: 'nums', values: nums, pointers: xi !== null ? [{ name: 'x', index: xi }] : [], ranges: xi !== null && xi > 0 ? [{ from: 0, to: xi - 1, style: 'visited' }] : [] }
    return [a, heapTree(heap, marks, `min-heap (smallest on top), size ≤ k = ${k}`), heapArray(heap, marks)]
  }
  const vars = () => ({ k, x: xi !== null ? nums[xi] : null, 'len(heap)': heap.length, 'heap[0]': heap.length ? heap[0] : null })

  frames.push({
    line: LINE.def,
    note: `Find the ${k}th largest number. Keep a min-heap of the ${k} largest numbers seen so far: its top is the smallest of them, which is exactly the ${k}th largest.`,
    vars: { k },
    structures: structures(),
  })
  if (!(k >= 1 && k <= nums.length)) {
    frames.push({ line: LINE.guard, note: `k = ${k} must be between 1 and ${nums.length}.`, vars: { k }, structures: structures() })
    frames.push({ line: LINE.none, note: 'Return None.', vars: { k }, structures: structures(), done: true, result: 'None' })
    return frames
  }
  frames.push({ line: LINE.guard, note: `k = ${k} is valid.`, vars: { k }, structures: structures() })
  frames.push({ line: LINE.init, note: 'Start with an empty heap.', vars: vars(), structures: structures() })

  for (let idx = 0; idx < nums.length; idx++) {
    xi = idx
    const x = nums[idx]
    frames.push({ line: LINE.loop, note: `x = ${x}.`, vars: vars(), structures: structures() })
    heap.push(x)
    const end = heap.length - 1
    const parent = end > 0 ? heap[(end - 1) >> 1] : null
    const willSwap = parent !== null && x < parent
    const ask = parent !== null && !asked.sift && willSwap
    if (ask) asked.sift = true
    frames.push({
      line: LINE.push,
      note: ask ? `heappush: put ${x} at the end (index ${end}).` : `heappush: put ${x} at the end (index ${end}), then let it rise to its place.`,
      vars: vars(),
      structures: structures([[end, 'active'], ...(parent !== null ? ([[(end - 1) >> 1, 'compare']] as [number, MarkStyle][]) : [])]),
      predict: ask
        ? {
            prompt: `${x} is at the bottom; its parent is ${parent}. In a min-heap, what happens?`,
            options: [`Swap: ${x} moves up`, `Nothing: ${x} stays at the bottom`],
            answerIndex: 0,
            explanation: `Every parent must be ≤ its children. ${x} < ${parent}, so they swap, and ${x} keeps rising until its parent is smaller or it reaches the top. That takes at most log n swaps.`,
          }
        : undefined,
    })
    siftUp(heap, end, minFirst, (kind, at, other) => {
      if (kind === 'swap') {
        frames.push({ line: LINE.push, note: `${heap[at]} < ${heap[other!]}: swap. ${heap[at]} moves up to index ${at}.`, vars: vars(), structures: structures([[at, 'active'], [other!, 'compare']]) })
      } else if (end > 0) {
        frames.push({
          line: LINE.push,
          note: other === null ? `${heap[at]} reached the top.` : `${heap[at]} ≥ its parent ${heap[other]}: it stays at index ${at}.`,
          vars: vars(),
          structures: structures([[at, 'found']]),
        })
      }
    })
    const over = heap.length > k
    const askPop = over && !asked.pop
    if (askPop) asked.pop = true
    frames.push({
      line: LINE.check,
      note: over ? `The heap has ${heap.length} numbers, one more than k = ${k}.` : `The heap has ${heap.length} ≤ k = ${k} numbers. Keep them all.`,
      vars: vars(),
      structures: structures(),
      predict: askPop
        ? {
            prompt: `The heap holds ${heap.length} numbers but we only keep ${k}. Which one is removed?`,
            options: ['The smallest, at the top', 'The largest', `The one just added (${x})`],
            answerIndex: 0,
            explanation: `We want the ${k} largest. The smallest of the ${k + 1} can't be among them, and a min-heap keeps exactly that one on top, ready to pop.`,
          }
        : undefined,
    })
    if (!over) continue
    const top = heap[0]
    const last = heap.pop()!
    if (heap.length) heap[0] = last
    frames.push({
      line: LINE.pop,
      note: heap.length ? `heappop: remove the top, ${top}. Move the last value, ${last}, to the top and let it sink.` : `heappop: remove ${top}.`,
      vars: vars(),
      structures: structures(heap.length ? [[0, 'active']] : []),
    })
    siftDown(heap, 0, minFirst, (kind, at, other) => {
      if (kind === 'swap') {
        frames.push({ line: LINE.pop, note: `${heap[at]} > its smaller child ${heap[other!]}: swap. ${heap[at]} sinks to index ${at}.`, vars: vars(), structures: structures([[at, 'active'], [other!, 'compare']]) })
      } else {
        frames.push({
          line: LINE.pop,
          note: other === null ? `${heap[at]} has no children: it settles at index ${at}.` : `${heap[at]} ≤ its children: it settles at index ${at}.`,
          vars: vars(),
          structures: structures([[at, 'found']]),
        })
      }
    })
  }
  xi = null
  frames.push({
    line: LINE.ret,
    note: `The heap holds the ${k} largest numbers [${[...heap].sort((a, b) => b - a).join(', ')}]. Its top, ${heap[0]}, is the ${k}th largest.`,
    vars: vars(),
    structures: structures([[0, 'found']]),
    done: true,
    result: String(heap[0]),
  })
  return frames
}
