// Displayed to the user. tracer.ts mirrors this line by line; keep LINE in sync.
export const code = `def max_depth(node):
    if node is None:
        return 0
    left = max_depth(node.left)
    right = max_depth(node.right)
    return 1 + max(left, right)`

export const LINE = { def: 1, check: 2, retZero: 3, left: 4, right: 5, ret: 6 } as const
