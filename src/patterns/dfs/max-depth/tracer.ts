import type { Frame, Predict, Structure, TreeStructure } from '../../../engine/types'
import { CallStack } from '../../shared/callStack'
import { buildTree, nodeMap } from '../../shared/tree'
import { LINE } from './code.py'

export type MaxDepthInput = { tree: (number | null)[] }

export function trace({ tree }: MaxDepthInput): Frame[] {
  const { rootId, nodes } = buildTree(tree)
  const byId = nodeMap(nodes)
  const frames: Frame[] = []
  const stack: (string | null)[] = [] // call stack; null = a call on None
  const finished = new Map<string, number>() // node id -> returned depth
  let predicts = 0
  const cs = new CallStack('stack', 'call stack (each call has its own node, left and right)')

  const val = (id: string | null) => (id ? String(byId.get(id)!.value) : 'None')
  const top = () => stack[stack.length - 1] ?? null

  function structures(): Structure[] {
    const current = top()
    const t: TreeStructure = {
      kind: 'tree',
      id: 'tree',
      label: 'tree (blue = on the call stack, teal = finished, badge = returned depth)',
      rootId,
      nodes,
      marks: [
        ...[...finished.keys()].map((id) => ({ id, style: 'visited' as const })),
        ...stack.filter((id): id is string => id !== null && id !== current).map((id) => ({ id, style: 'window' as const })),
        ...(current ? [{ id: current, style: 'active' as const }] : []),
      ],
      pointers: current ? [{ name: 'node', id: current }] : [],
      badges: Object.fromEntries([...finished].map(([id, d]) => [id, `=${d}`])),
    }
    return [t, cs.snapshot()]
  }

  function returnPredict(id: string, l: number, r: number): Predict {
    const correct = 1 + Math.max(l, r)
    const options = [...new Set([correct, Math.max(l, r), l + r + 1, 1 + Math.min(l, r), correct + 1])].slice(0, 3).map(String)
    const shift = Number(id.slice(1)) % options.length
    const rotated = [...options.slice(shift), ...options.slice(0, shift)]
    return {
      prompt: `left = ${l}, right = ${r}. What does max_depth(${val(id)}) return?`,
      options: rotated,
      answerIndex: rotated.indexOf(String(correct)),
      explanation: `The deeper subtree decides the depth (max(${l}, ${r}) = ${Math.max(l, r)}), plus 1 for this node itself.`,
    }
  }

  /** Mirrors max_depth(node). Emits frames as the Python would run. */
  function call(id: string | null, callerWaitsAt: string | null): number {
    stack.push(id)
    cs.push(`max_depth(${val(id)})`, callerWaitsAt)
    if (id === null) {
      frames.push({ line: LINE.retZero, note: 'max_depth(None): there is no node here, so this empty subtree has depth 0.', vars: { node: null }, structures: structures() })
      stack.pop()
      cs.pop()
      return 0
    }
    const n = byId.get(id)!
    frames.push({ line: LINE.check, note: `max_depth(${val(id)}): a real node, so we need the depths of both its subtrees.`, vars: { node: val(id) }, structures: structures() })
    frames.push({
      line: LINE.left,
      note: n.left ? `Go deep first: call max_depth on the left child, ${val(n.left)}. This call waits until that whole subtree is done.` : `Call max_depth on the left child, which is None.`,
      vars: { node: val(id) },
      structures: structures(),
    })
    const l = call(n.left, 'line 4: left = max_depth(node.left)')
    cs.set({ left: l })
    frames.push({ line: LINE.left, note: `Back in max_depth(${val(id)}): left = ${l}.`, vars: { node: val(id), left: l }, structures: structures() })
    frames.push({
      line: LINE.right,
      note: n.right ? `Now call max_depth on the right child, ${val(n.right)}.` : `Call max_depth on the right child, which is None.`,
      vars: { node: val(id), left: l },
      structures: structures(),
    })
    const r = call(n.right, 'line 5: right = max_depth(node.right)')
    cs.set({ right: r })
    const ask = predicts < 2 && (n.left !== null || n.right !== null)
    if (ask) predicts++
    frames.push({
      line: LINE.right,
      note: `Back in max_depth(${val(id)}): right = ${r}.`,
      vars: { node: val(id), left: l, right: r },
      structures: structures(),
      predict: ask ? returnPredict(id, l, r) : undefined,
    })
    const d = 1 + Math.max(l, r)
    finished.set(id, d)
    frames.push({ line: LINE.ret, note: `Return 1 + max(${l}, ${r}) = ${d}.`, vars: { node: val(id), left: l, right: r }, structures: structures() })
    stack.pop()
    cs.pop()
    return d
  }

  frames.push({
    line: LINE.def,
    note: 'Depth-first search dives down one branch as far as it goes before backing up. Recursion does this for us: each call waits on the stack until its children return.',
    vars: {},
    structures: structures(),
  })
  const depth = call(rootId, null)
  frames.push({
    line: LINE.ret,
    note: rootId ? `The root returned ${depth}: the longest root-to-leaf path has ${depth} node${depth > 1 ? 's' : ''}.` : 'The tree is empty, so its depth is 0.',
    vars: { result: depth },
    structures: structures(),
    done: true,
    result: String(depth),
  })
  return frames
}
