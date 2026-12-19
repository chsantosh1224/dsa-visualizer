import type { ArrayStructure, Frame, ListStructure, RangeMark, Structure } from '../../../engine/types'
import { LINE } from './code.py'

export type ValidParenthesesInput = { s: string }

const PAIRS: Record<string, string> = { ')': '(', ']': '[', '}': '{' }

export function validateBrackets(value: unknown): string | null {
  return /^[()[\]{}]*$/.test(value as string) ? null : 'Use only brackets: ( ) [ ] { }'
}

export function trace({ s }: ValidParenthesesInput): Frame[] {
  const chars = [...s]
  const frames: Frame[] = []
  const stack: number[] = [] // indices of unmatched openers
  const matched: number[] = []
  let i: number | null = null
  const asked = { pop: false, fail: false }

  function structures(extra: RangeMark[] = []): Structure[] {
    const ranges: RangeMark[] = [
      ...matched.map((k) => ({ from: k, to: k, style: 'visited' as const })),
      ...stack.map((k) => ({ from: k, to: k, style: 'window' as const })),
    ]
    const a: ArrayStructure = { kind: 'array', id: 's', label: 's (blue = waiting on the stack, teal = matched)', values: chars, pointers: i !== null ? [{ name: 'i', index: i }] : [], ranges: [...ranges, ...extra] }
    const st: ListStructure = { kind: 'list', id: 'stack', label: 'stack (bottom → top)', items: stack.map((k) => chars[k]), highlight: stack.length ? [stack.length - 1] : [] }
    return [a, st]
  }
  const vars = () => ({ ch: i !== null ? chars[i] : null, i })

  frames.push({
    line: LINE.def,
    note: 'Every bracket must be closed by the same kind, in the right order. The most recent unclosed opener must be closed first: last in, first out. That is exactly a stack.',
    vars: {},
    structures: structures(),
  })
  frames.push({ line: LINE.pairs, note: 'pairs maps each closer to the opener it needs.', vars: {}, structures: structures() })
  frames.push({ line: LINE.stack, note: 'The stack holds openers still waiting for their closer.', vars: {}, structures: structures() })

  for (let k = 0; k < chars.length; k++) {
    i = k
    const ch = chars[k]
    frames.push({ line: LINE.loop, note: `Read '${ch}'.`, vars: vars(), structures: structures([{ from: k, to: k, style: 'active' }]) })
    if (!(ch in PAIRS)) {
      frames.push({ line: LINE.isClose, note: `'${ch}' is an opener.`, vars: vars(), structures: structures([{ from: k, to: k, style: 'active' }]) })
      stack.push(k)
      frames.push({ line: LINE.push, note: `Push '${ch}': it waits until its closer shows up.`, vars: vars(), structures: structures() })
      continue
    }
    const top = stack.at(-1)
    const ok = top !== undefined && chars[top] === PAIRS[ch]
    const key = ok ? 'pop' : 'fail'
    const ask = !asked[key]
    asked[key] = true
    frames.push({
      line: LINE.isClose,
      note: `'${ch}' is a closer. It needs '${PAIRS[ch]}' on top of the stack.`,
      vars: vars(),
      structures: structures([{ from: k, to: k, style: 'active' }, ...(top !== undefined ? [{ from: top, to: top, style: 'compare' as const }] : [])]),
      predict: ask
        ? {
            prompt: top === undefined ? `'${ch}' arrives and the stack is empty. What happens?` : `'${ch}' arrives and the top of the stack is '${chars[top]}'. What happens?`,
            options: ['Pop the top: they match', `Return False`, `Push '${ch}'`],
            answerIndex: ok ? 0 : 1,
            explanation: ok
              ? `'${chars[top!]}' is the most recent unclosed opener and '${ch}' closes it, so pop it.`
              : top === undefined
                ? `Nothing is open, so '${ch}' has nothing to close.`
                : `The most recent open bracket is '${chars[top]}', which must close before anything else, but '${ch}' doesn't close it.`,
          }
        : undefined,
    })
    frames.push({
      line: LINE.check,
      note: ok ? `Top is '${chars[top!]}': a match.` : top === undefined ? 'The stack is empty: nothing to close.' : `Top is '${chars[top]}', which '${ch}' can't close.`,
      vars: vars(),
      structures: structures([{ from: k, to: k, style: 'compare' }, ...(top !== undefined ? [{ from: top, to: top, style: 'compare' as const }] : [])]),
    })
    if (!ok) {
      frames.push({ line: LINE.fail, note: 'Mismatch, so the string is not valid. Return False.', vars: vars(), structures: structures([{ from: k, to: k, style: 'compare' }]), done: true, result: 'False' })
      return frames
    }
    stack.pop()
    matched.push(top!, k)
    frames.push({ line: LINE.pop, note: `Pop '${chars[top!]}': the pair at ${top} and ${k} is closed.`, vars: vars(), structures: structures([{ from: top!, to: top!, style: 'found' }, { from: k, to: k, style: 'found' }]) })
  }
  i = null
  const valid = stack.length === 0
  frames.push({
    line: LINE.ret,
    note: valid ? 'Everything was matched and the stack is empty. Return True.' : `The stack still holds ${stack.length} unclosed opener${stack.length > 1 ? 's' : ''}. Return False.`,
    vars: vars(),
    structures: structures(valid ? [] : stack.map((k) => ({ from: k, to: k, style: 'compare' as const }))),
    done: true,
    result: valid ? 'True' : 'False',
  })
  return frames
}
