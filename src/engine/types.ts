// The core contract. Tracers produce Frame[]; renderers only ever read frames.

/** How a cell, node or range is highlighted. */
export type MarkStyle = 'window' | 'active' | 'eliminated' | 'found' | 'compare' | 'visited'

export type PointerMark = { name: string; index: number; color?: string }

export type RangeMark = {
  from: number // inclusive
  to: number // inclusive
  style: MarkStyle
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

/** A plain list of short items: a queue, a stack, a path, a list of results. */
export type ListStructure = {
  kind: 'list'
  id: string
  label: string
  items: string[]
  highlight?: number[] // indices drawn as 'active'
}

/** A 2D grid of single characters or short labels (mazes, islands, chess boards). */
export type GridStructure = {
  kind: 'grid'
  id: string
  label: string
  cells: string[][] // '#' draws a wall, '.' an empty cell, 'Q' a queen
  marks: { r: number; c: number; style: MarkStyle }[]
  rowLabels?: string[] // shown instead of row numbers (e.g. a DP table's characters)
  colLabels?: string[]
}

/** A recursion tree: one node per call, laid out from the finished tree so nodes never move. */
export type CallTreeNode = {
  id: string
  label: string
  parent: string | null
  x: number // centre, in leaf slots from the left edge (a parent sits over its children)
  depth: number
}
export type CallTreeStructure = {
  kind: 'callTree'
  id: string
  label: string
  nodes: CallTreeNode[] // only the calls made so far, in call order
  marks: { id: string; style: MarkStyle }[]
  slots: number // width of the finished tree, in leaf slots
  levels: number // depth of the finished tree + 1
}

/** The call stack: one frame per active function call, bottom (oldest) first. */
export type CallStackFrame = {
  id: string // unique per call, stable while the call is active
  call: string // e.g. "backtrack(start=1)"
  locals: Record<string, VarValue> // this call's own local variables (arguments are in `call`)
  waitingAt: string | null // where a paused caller resumes, e.g. "line 7: backtrack(i + 1)"; null for the running frame
}
export type CallStackStructure = {
  kind: 'callStack'
  id: string
  label: string
  frames: CallStackFrame[]
}

/** A singly linked list drawn left to right. The last node points to `cycleTo` (a node id) or None. */
export type LinkedListStructure = {
  kind: 'linkedList'
  id: string
  label: string
  nodes: { id: string; value: number | string }[] // in list order; ids stable across frames
  cycleTo: string | null
  pointers: { name: string; id: string; color?: string }[]
  marks: { id: string; style: MarkStyle }[]
}

export type TreeNode = { id: string; value: number | string; left: string | null; right: string | null }

/** A binary tree. Node ids must stay stable across frames. */
export type TreeStructure = {
  kind: 'tree'
  id: string
  label: string
  rootId: string | null
  nodes: TreeNode[]
  marks: { id: string; style: MarkStyle }[]
  pointers: { name: string; id: string; color?: string }[]
  badges?: Record<string, string> // small label under a node, e.g. a returned value
}

export type Structure = ArrayStructure | MapStructure | ListStructure | GridStructure | TreeStructure | LinkedListStructure | CallTreeStructure | CallStackStructure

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

/** Describes one field of a problem's custom-input form. */
export type InputField = {
  name: string
  label: string
  type: 'numberArray' | 'nullableNumberArray' | 'number' | 'string' | 'grid'
  placeholder?: string
  hint?: string
  maxLength?: number // max elements (arrays) or characters (strings); defaults to MAX_INPUT_LENGTH
  minLength?: number
  min?: number // for numbers and array elements
  max?: number
  integer?: boolean
  allowedChars?: string // grid only
  maxRows?: number // grid only, default MAX_GRID_SIZE
  maxCols?: number
  /** Extra check on the parsed value; return a friendly error or null. */
  validate?: (value: unknown) => string | null
}

/** One concrete problem solved with a pattern. */
export type Problem = {
  id: string
  title: string // e.g. "Two Sum II (LeetCode 167)"
  description: string // one or two sentences: what the problem asks
  code: string // clean Python shown to the user
  inputSchema: InputField[]
  defaultInput: Record<string, unknown>
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  trace: (input: any) => Frame[]
}

export type Pattern = {
  id: string
  title: string
  summary: string // 2–3 sentences of intuition
  whenToUse: string[]
  problems: Problem[] // the first one is the default
}

export const MAX_FRAMES = 500
export const MAX_INPUT_LENGTH = 20
export const MAX_GRID_SIZE = 8
