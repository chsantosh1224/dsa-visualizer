import type { ArrayStructure, Frame, MapStructure, Predict, RangeMark, VarValue } from '../../../engine/types'
import { LINE } from './code.py'

export type SlidingWindowInput = { s: string }

const MAX_PREDICTS = 2

export function trace({ s }: SlidingWindowInput): Frame[] {
  const chars = [...s]
  const n = chars.length
  const frames: Frame[] = []
  const lastSeen = new Map<string, number>()
  let left = 0
  let best = 0
  let bestFrom = 0
  let predicts = 0

  type View = { right?: number; extra?: RangeMark[]; highlightKey?: string; showWindow?: boolean }

  function structures({ right, extra = [], highlightKey, showWindow = true }: View): [ArrayStructure, MapStructure] {
    const ranges: RangeMark[] = []
    // Characters left of the window can never be part of a later answer.
    if (left > 0) ranges.push({ from: 0, to: Math.min(left, n) - 1, style: 'eliminated' })
    if (showWindow && right !== undefined && left <= right) ranges.push({ from: left, to: right, style: 'window' })
    const pointers = []
    if (left < n) pointers.push({ name: 'left', index: left })
    if (right !== undefined && right < n) pointers.push({ name: 'right', index: right })
    return [
      { kind: 'array', id: 's', label: 's', values: chars, pointers, ranges: [...ranges, ...extra] },
      { kind: 'map', id: 'last_seen', label: 'last_seen (char → last index)', entries: [...lastSeen.entries()], highlightKey },
    ]
  }

  const quote = (c: string) => `'${c}'`
  const windowText = (from: number, to: number) => quote(chars.slice(from, to + 1).join(''))
  const vars = (extra: Record<string, VarValue> = {}): Record<string, VarValue> => ({ left, best, ...extra })

  frames.push({
    line: LINE.def,
    note:
      n === 0
        ? 'The string is empty, so the longest substring without repeats has length 0.'
        : `Find the longest run of characters in ${quote(s)} with no character repeated.`,
    vars: {},
    structures: structures({}),
  })
  frames.push({
    line: LINE.initMap,
    note: 'last_seen remembers the most recent index of every character we have passed.',
    vars: {},
    structures: structures({}),
  })
  frames.push({
    line: LINE.initLeft,
    note: 'left marks the start of the window. The window is always s[left..right].',
    vars: { left },
    structures: structures({}),
  })
  frames.push({
    line: LINE.initBest,
    note: 'best holds the longest valid window found so far.',
    vars: vars(),
    structures: structures({}),
  })

  for (let right = 0; right < n; right++) {
    const ch = chars[right]
    frames.push({
      line: LINE.loop,
      note: `right moves to index ${right}, bringing ${quote(ch)} into the window.`,
      vars: vars({ right, ch }),
      structures: structures({ right, extra: [{ from: right, to: right, style: 'active' }] }),
    })

    const prev = lastSeen.get(ch)
    if (prev !== undefined && prev >= left) {
      const dupMarks: RangeMark[] = [
        { from: prev, to: prev, style: 'compare' },
        { from: right, to: right, style: 'compare' },
      ]
      let predict: Predict | undefined
      if (predicts < MAX_PREDICTS) {
        predicts++
        predict = makePredict(ch, prev, left, right)
      }
      frames.push({
        line: LINE.checkDup,
        note: `${quote(ch)} was last seen at index ${prev}, which is inside the window. The window now has two ${quote(ch)}s.`,
        vars: vars({ right, ch }),
        structures: structures({ right, extra: dupMarks, highlightKey: ch }),
        predict,
      })
      const oldLeft = left
      left = prev + 1
      frames.push({
        line: LINE.jumpLeft,
        note: `Shrink: left jumps from ${oldLeft} to ${left}, just past the old ${quote(ch)}. Now the window ${windowText(left, right)} has no repeats.`,
        vars: vars({ right, ch }),
        structures: structures({ right, extra: [{ from: right, to: right, style: 'compare' }], highlightKey: ch }),
      })
    } else {
      frames.push({
        line: LINE.checkDup,
        note:
          prev === undefined
            ? `${quote(ch)} hasn't been seen before, so the window stays valid.`
            : `${quote(ch)} was seen at index ${prev}, but that's left of the window (left = ${left}), so it doesn't count.`,
        vars: vars({ right, ch }),
        structures: structures({ right, highlightKey: prev === undefined ? undefined : ch }),
      })
    }

    lastSeen.set(ch, right)
    frames.push({
      line: LINE.record,
      note: `Record last_seen[${quote(ch)}] = ${right}.`,
      vars: vars({ right, ch }),
      structures: structures({ right, highlightKey: ch }),
    })

    const len = right - left + 1
    if (len > best) {
      best = len
      bestFrom = left
      frames.push({
        line: LINE.updateBest,
        note: `Window ${windowText(left, right)} has length ${len}. New best!`,
        vars: vars({ right, ch }),
        structures: structures({ right, extra: [{ from: left, to: right, style: 'found' }] }),
      })
    } else {
      frames.push({
        line: LINE.updateBest,
        note: `Window ${windowText(left, right)} has length ${len}, which doesn't beat best = ${best}.`,
        vars: vars({ right, ch }),
        structures: structures({ right }),
      })
    }
  }

  frames.push({
    line: LINE.returnBest,
    note:
      n === 0
        ? 'Nothing to scan, so return 0.'
        : `Done. The longest substring without repeats is ${windowText(bestFrom, bestFrom + best - 1)}, length ${best}.`,
    vars: vars(),
    structures: structures({
      showWindow: false,
      extra: best > 0 ? [{ from: bestFrom, to: bestFrom + best - 1, style: 'found' }] : [],
    }),
    done: true,
    result: String(best),
  })
  return frames
}

function makePredict(ch: string, prev: number, left: number, right: number): Predict {
  const correct = prev + 1
  // Plausible wrong answers: shrink by one, or restart at right.
  const candidates = [correct, left + 1, right, prev, 0]
  const unique = [...new Set(candidates)].slice(0, 3)
  // Rotate so the right answer isn't always first.
  const shift = right % unique.length
  const options = [...unique.slice(shift), ...unique.slice(0, shift)]
  return {
    prompt: `'${ch}' is already in the window (at index ${prev}). Where does left jump to?`,
    options: options.map((i) => `index ${i}`),
    answerIndex: options.indexOf(correct),
    explanation: `left jumps to ${correct}, one past the old '${ch}'. Any window starting at or before index ${prev} would still contain both '${ch}'s, so we can skip all of them in one move.`,
  }
}
