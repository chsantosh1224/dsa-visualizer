import type { Predict } from '../../engine/types'

/** A "what goes in this cell?" question; distractors are nearby values. */
export function valuePredict(prompt: string, correct: number, distractors: number[], explanation: string, seed: number): Predict {
  const options = [...new Set([correct, ...distractors.filter((d) => d >= 0)])].slice(0, 3).map(String)
  const shift = seed % options.length
  const rotated = [...options.slice(shift), ...options.slice(0, shift)]
  return { prompt, options: rotated, answerIndex: rotated.indexOf(String(correct)), explanation }
}
