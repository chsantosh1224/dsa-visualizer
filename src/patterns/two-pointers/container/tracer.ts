import type { ArrayStructure, Frame, PointerMark, RangeMark } from '../../../engine/types'
import { LINE } from './code.py'

export type ContainerInput = { height: number[] }

export function trace({ height }: ContainerInput): Frame[] {
  const n = height.length
  const frames: Frame[] = []
  let l = 0
  let r = n - 1
  let best = 0
  let bestPair: [number, number] | null = null
  const asked = { left: false, right: false }

  function array(extra: RangeMark[] = [], showPointers = true): ArrayStructure {
    const pointers: PointerMark[] = []
    const ranges: RangeMark[] = []
    if (showPointers && l < n) pointers.push({ name: 'l', index: l })
    if (showPointers && r >= 0 && r < n) pointers.push({ name: 'r', index: r })
    if (l > 0) ranges.push({ from: 0, to: Math.min(l, n) - 1, style: 'eliminated' })
    if (r >= 0 && r < n - 1) ranges.push({ from: r + 1, to: n - 1, style: 'eliminated' })
    return { kind: 'array', id: 'height', label: 'height (line heights)', values: height, pointers, ranges: [...ranges, ...extra] }
  }
  const pair = (a: number, b: number, style: RangeMark['style']): RangeMark[] => [
    { from: a, to: a, style },
    { from: b, to: b, style },
  ]

  frames.push({
    line: LINE.def,
    note: 'Each number is the height of a vertical line. Pick two lines that, with the x-axis, hold the most water.',
    vars: {},
    structures: [array([], false)],
  })
  frames.push({
    line: LINE.init,
    note:
      n < 2
        ? 'With fewer than two lines there is no container at all.'
        : `Start with the widest container: l = 0 and r = ${r}. Width can only shrink from here, so we need taller lines to do better.`,
    vars: { l, r },
    structures: [array()],
  })
  frames.push({ line: LINE.best, note: 'best stores the largest area seen so far.', vars: { l, r, best }, structures: [array()] })

  while (true) {
    if (!(l < r)) {
      frames.push({
        line: LINE.loop,
        note: n < 2 ? 'l < r is false, so the loop never runs.' : 'l and r have met. Every useful pair has been checked.',
        vars: { l, r, best },
        structures: [array()],
      })
      break
    }
    frames.push({ line: LINE.loop, note: `l < r (${l} < ${r}): check this container.`, vars: { l, r, best }, structures: [array()] })

    const h = Math.min(height[l], height[r])
    const area = h * (r - l)
    frames.push({
      line: LINE.area,
      note: `Water level is the shorter line, min(${height[l]}, ${height[r]}) = ${h}. Width is ${r} - ${l} = ${r - l}. Area = ${area}.`,
      vars: { l, r, best, area },
      structures: [array(pair(l, r, 'compare'))],
    })
    if (area > best) {
      best = area
      bestPair = [l, r]
      frames.push({ line: LINE.updateBest, note: `${area} is the biggest so far. best = ${best}.`, vars: { l, r, best, area }, structures: [array(pair(l, r, 'found'))] })
    } else {
      frames.push({ line: LINE.updateBest, note: `${area} doesn't beat best = ${best}.`, vars: { l, r, best, area }, structures: [array(pair(l, r, 'compare'))] })
    }

    const moveLeft = height[l] < height[r]
    const side = moveLeft ? 'left' : 'right'
    const ask = !asked[side]
    asked[side] = true
    frames.push({
      line: LINE.check,
      note: moveLeft
        ? `height[l] = ${height[l]} is shorter than height[r] = ${height[r]}.`
        : `height[l] = ${height[l]} is not shorter than height[r] = ${height[r]}.`,
      vars: { l, r, best, area },
      structures: [array(pair(l, r, 'compare'))],
      predict: ask
        ? {
            prompt: `height[l] = ${height[l]}, height[r] = ${height[r]}. Which pointer should move?`,
            options: ['l moves right', 'r moves left'],
            answerIndex: moveLeft ? 0 : 1,
            explanation: `The shorter line caps the water level. Moving the taller line can only make the container narrower without raising that cap, so move the shorter one (${moveLeft ? 'l' : 'r'}).${height[l] === height[r] ? ' When both are equal, either works; this code moves r.' : ''}`,
          }
        : undefined,
    })
    if (moveLeft) {
      const old = l
      l++
      frames.push({
        line: LINE.moveL,
        note: `Move l to ${l}. Line ${old} (height ${height[old]}) can't do better with any closer partner: the water would be at most ${height[old]} high and narrower.`,
        vars: { l, r, best, area },
        structures: [array()],
      })
    } else {
      const old = r
      r--
      frames.push({
        line: LINE.moveR,
        note: `Move r to ${r}. Line ${old} (height ${height[old]}) can't do better with any closer partner.`,
        vars: { l, r, best, area },
        structures: [array()],
      })
    }
  }

  frames.push({
    line: LINE.ret,
    note: bestPair
      ? `The most water is ${best}, between lines ${bestPair[0]} and ${bestPair[1]}.`
      : 'No container can be formed, so the answer is 0.',
    vars: { l, r, best },
    structures: [array(bestPair ? pair(bestPair[0], bestPair[1], 'found') : [], false)],
    done: true,
    result: String(best),
  })
  return frames
}
