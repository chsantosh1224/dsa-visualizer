import type { CallTreeNode, CallTreeStructure, MarkStyle } from '../../engine/types'

/**
 * Records a recursion as it runs, for a callTree structure.
 * enter() when a call starts, exit() when it returns; snapshot() for each frame.
 * Call layout() once after tracing: every snapshot shares the node objects, so they all get positions.
 */
export class CallTree {
  private nodes: CallTreeNode[] = []
  private stack: string[] = []
  private final = new Map<string, MarkStyle>() // finished calls: visited, found or eliminated
  private lastExited: string | null = null
  private undoing: string | null = null
  private id: string
  private label: string
  constructor(id: string, label: string) {
    this.id = id
    this.label = label
  }

  private add(label: string): CallTreeNode {
    const parent = this.stack.at(-1) ?? null
    const depth = parent === null ? 0 : this.nodes.find((n) => n.id === parent)!.depth + 1
    const node = { id: `c${this.nodes.length}`, label, parent, x: 0, depth }
    this.nodes.push(node)
    return node
  }

  enter(label: string) {
    this.stack.push(this.add(label).id)
  }

  exit() {
    const id = this.stack.pop()!
    this.lastExited = id
    if (!this.final.has(id)) this.final.set(id, 'visited')
  }

  /** The current call is a solution. */
  found() {
    this.final.set(this.stack.at(-1)!, 'found')
  }

  /** A choice the current call rejected without recursing (drawn as a dead branch). */
  prune(label: string) {
    this.final.set(this.add(label).id, 'eliminated')
  }

  private size = { slots: 1, levels: 1 }

  /**
   * The current call is undoing the choice that led to the call that just returned.
   * Shown (as a 'compare' mark) on the next snapshot only: call it right before the undo frame.
   */
  undo() {
    this.undoing = this.lastExited
  }

  snapshot(): CallTreeStructure {
    const marks: CallTreeStructure['marks'] = []
    const onStack = new Set(this.stack)
    const active = this.stack.at(-1)
    for (const n of this.nodes) {
      if (n.id === active) marks.push({ id: n.id, style: 'active' })
      else if (onStack.has(n.id)) marks.push({ id: n.id, style: 'window' })
      const done = this.final.get(n.id)
      if (done && (done === 'found' || !onStack.has(n.id))) marks.push({ id: n.id, style: done })
    }
    if (this.undoing) marks.push({ id: this.undoing, style: 'compare' })
    this.undoing = null
    return { kind: 'callTree', id: this.id, label: this.label, nodes: [...this.nodes], marks, ...this.size }
  }

  /** Assign positions from the finished tree. Snapshots taken earlier get them too. */
  layout(frames: { structures: { kind: string }[] }[]) {
    const children = new Map<string | null, CallTreeNode[]>()
    for (const n of this.nodes) children.set(n.parent, [...(children.get(n.parent) ?? []), n])
    let next = 0
    const place = (n: CallTreeNode): number => {
      const kids = children.get(n.id) ?? []
      const xs = kids.map(place)
      if (xs.length) n.x = (xs[0] + xs[xs.length - 1]) / 2
      else {
        const w = this.final.get(n.id) === 'eliminated' ? 0.5 : 1 // dead ends take half a slot
        n.x = next + w / 2
        next += w
      }
      return n.x
    }
    for (const root of children.get(null) ?? []) place(root)
    this.size = { slots: Math.max(1, next), levels: Math.max(1, ...this.nodes.map((n) => n.depth + 1)) }
    for (const f of frames)
      for (const s of f.structures) if (s.kind === 'callTree') Object.assign(s, this.size)
  }
}
