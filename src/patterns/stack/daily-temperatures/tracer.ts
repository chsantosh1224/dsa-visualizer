import type { ArrayStructure, Frame, ListStructure, RangeMark, Structure } from '../../../engine/types'
import { LINE } from './code.py'

export type DailyTemperaturesInput = { temps: number[] }

export function trace({ temps }: DailyTemperaturesInput): Frame[] {
  const n = temps.length
  const frames: Frame[] = []
  const answer = temps.map(() => 0)
  const answered = new Set<number>()
  const stack: number[] = []
  let i: number | null = null
  const asked = { pop: false, push: false }

  function structures(extra: RangeMark[] = [], answerMark?: number): Structure[] {
    const ranges: RangeMark[] = stack.map((k) => ({ from: k, to: k, style: 'window' as const }))
    const t: ArrayStructure = { kind: 'array', id: 'temps', label: 'temps (blue = waiting on the stack)', values: temps, pointers: i !== null ? [{ name: 'i', index: i }] : [], ranges: [...ranges, ...extra] }
    const a: ArrayStructure = {
      kind: 'array',
      id: 'answer',
      label: 'answer (days to wait)',
      values: answer,
      pointers: [],
      ranges: [
        ...[...answered].map((k) => ({ from: k, to: k, style: 'visited' as const })),
        ...(answerMark !== undefined ? [{ from: answerMark, to: answerMark, style: 'found' as const }] : []),
      ],
    }
    const s: ListStructure = { kind: 'list', id: 'stack', label: 'stack (bottom → top)', items: stack.map((k) => `day ${k}: ${temps[k]}°`), highlight: stack.length ? [stack.length - 1] : [] }
    return [t, s, a]
  }

  frames.push({
    line: LINE.def,
    note: 'For each day, how many days until a warmer one? Instead of looking ahead from every day (O(n²)), keep the days still waiting on a stack. Their temperatures only go down from bottom to top, a "monotonic" stack.',
    vars: {},
    structures: structures(),
  })
  frames.push({ line: LINE.answer, note: 'Default every answer to 0: "no warmer day".', vars: {}, structures: structures() })
  frames.push({ line: LINE.stack, note: 'The stack holds days that have not found a warmer day yet.', vars: {}, structures: structures() })

  for (let k = 0; k < n; k++) {
    i = k
    const t = temps[k]
    frames.push({ line: LINE.loop, note: `Day ${k} is ${t}°.`, vars: { i, t }, structures: structures([{ from: k, to: k, style: 'active' }]) })
    while (true) {
      const top = stack.at(-1)
      const warmer = top !== undefined && temps[top] < t
      let predict
      if (top !== undefined) {
        const key = warmer ? 'pop' : 'push'
        if (!asked[key]) {
          asked[key] = true
          predict = {
            prompt: `Today (day ${k}) is ${t}°. The top of the stack is day ${top} at ${temps[top]}°. What happens?`,
            options: [`Pop day ${top}: answer[${top}] = ${k - top}`, `Push day ${k} on top`],
            answerIndex: warmer ? 0 : 1,
            explanation: warmer
              ? `Day ${top} was waiting for something warmer than ${temps[top]}°, and today is it. It waited ${k} - ${top} = ${k - top} days. Then check the next waiting day too.`
              : `${t}° is not warmer than ${temps[top]}°, so day ${top} keeps waiting, and so does everything below it (they are even warmer). Today joins the stack.`,
          }
        }
      }
      frames.push({
        line: LINE.whileCheck,
        note:
          top === undefined
            ? 'The stack is empty: nobody is waiting.'
            : predict
              ? `Compare today's ${t}° with day ${top} on top of the stack (${temps[top]}°).`
            : warmer
              ? `${t}° is warmer than day ${top}'s ${temps[top]}°.`
              : `${t}° is not warmer than day ${top}'s ${temps[top]}°. Stop.`,
        vars: { i, t },
        structures: structures([{ from: k, to: k, style: 'active' }, ...(top !== undefined ? [{ from: top, to: top, style: 'compare' as const }] : [])]),
        predict,
      })
      if (!warmer) break
      stack.pop()
      frames.push({ line: LINE.pop, note: `Pop day ${top}: its warmer day has arrived.`, vars: { i, t, j: top! }, structures: structures([{ from: top!, to: top!, style: 'found' }, { from: k, to: k, style: 'active' }]) })
      answer[top!] = k - top!
      answered.add(top!)
      frames.push({ line: LINE.record, note: `answer[${top}] = ${k} - ${top} = ${k - top!}.`, vars: { i, t, j: top! }, structures: structures([{ from: k, to: k, style: 'active' }], top!) })
    }
    stack.push(k)
    frames.push({ line: LINE.push, note: `Push day ${k}: it now waits for a day warmer than ${t}°.`, vars: { i, t }, structures: structures() })
  }
  i = null
  const result = `[${answer.join(', ')}]`
  frames.push({
    line: LINE.ret,
    note: stack.length ? `Days still on the stack never got a warmer day, so they keep 0. answer = ${result}.` : `answer = ${result}.`,
    vars: {},
    structures: structures(),
    done: true,
    result,
  })
  return frames
}
