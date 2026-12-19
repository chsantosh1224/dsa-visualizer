// The core contract. Tracers produce Frame[]; renderers only ever read frames.

export type PointerMark = { name: string; index: number; color?: string }

export type RangeMark = {
  from: number // inclusive
  to: number // inclusive
  style: 'window' | 'active' | 'eliminated' | 'found' | 'compare'
}

export type ArrayStructure = {
  kind: 'array'
  id: string // stable id, e.g. "nums"
  label: string
  values: (number | string)[]
  pointers: PointerMark[]
  ranges: RangeMark[]
}

export type MapStructure = {
  kind: 'map'
  id: string
  label: string
  entries: [string, string | number][]
  highlightKey?: string
}

export type Structure = ArrayStructure | MapStructure

export type Predict = {
  prompt: string
  options: string[]
  answerIndex: number
  explanation: string
}

export type VarValue = string | number | boolean | null

export type Frame = {
  line: number // 1-based line in the displayed Python code
  note: string // plain-English "why" for this step
  vars: Record<string, VarValue>
  structures: Structure[]
  predict?: Predict // set on the frame BEFORE the step being predicted
  done?: boolean // final frame
  result?: string // shown on the final frame
}

// Describes one field of a pattern's custom-input form.
// Not spelled out in the plan; kept minimal so InputForm can be generic.
export type InputField = {
  name: string
  label: string
  type: 'numberArray' | 'number' | 'string'
  placeholder?: string
  maxLength?: number // max elements (arrays) or characters (strings); defaults to MAX_INPUT_LENGTH
}

export type Pattern = {
  id: string
  title: string
  problem: string
  summary: string
  whenToUse: string[]
  code: string
  inputSchema: InputField[]
  defaultInput: Record<string, unknown>
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  trace: (input: any) => Frame[]
}

export const MAX_FRAMES = 500
export const MAX_INPUT_LENGTH = 20
