import type { CallStackFrame, CallStackStructure, VarValue } from '../../engine/types'

/**
 * Records the call stack for a callStack structure.
 * push() when a call starts (saying where its caller pauses), pop() when it returns,
 * set() when the running call assigns a local. snapshot() for each frame.
 */
export class CallStack {
  private frames: CallStackFrame[] = []
  private calls = 0
  private id: string
  private label: string
  constructor(id: string, label: string) {
    this.id = id
    this.label = label
  }

  /** Start a call. `callerWaitsAt` is the line the caller is paused on until this call returns. */
  push(call: string, callerWaitsAt: string | null = null, locals: Record<string, VarValue> = {}) {
    const caller = this.frames.at(-1)
    if (caller) caller.waitingAt = callerWaitsAt ?? 'the call above'
    this.frames.push({ id: `f${this.calls++}`, call, locals: { ...locals }, waitingAt: null })
  }

  /** The running call returns; its caller resumes. */
  pop() {
    this.frames.pop()
    const caller = this.frames.at(-1)
    if (caller) caller.waitingAt = null
  }

  /** Assign locals in the running call. */
  set(locals: Record<string, VarValue>) {
    Object.assign(this.frames.at(-1)!.locals, locals)
  }

  get depth() {
    return this.frames.length
  }

  snapshot(): CallStackStructure {
    return { kind: 'callStack', id: this.id, label: this.label, frames: this.frames.map((f) => ({ ...f, locals: { ...f.locals } })) }
  }
}
