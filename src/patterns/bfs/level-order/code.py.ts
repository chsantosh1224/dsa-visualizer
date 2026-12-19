// Displayed to the user. tracer.ts mirrors this line by line; keep LINE in sync.
export const code = `def level_order(root):
    if not root:
        return []
    result, queue = [], deque([root])
    while queue:
        level = []
        for _ in range(len(queue)):
            node = queue.popleft()
            level.append(node.val)
            if node.left:
                queue.append(node.left)
            if node.right:
                queue.append(node.right)
        result.append(level)
    return result`

export const LINE = {
  def: 1, empty: 2, retEmpty: 3, init: 4, loop: 5, newLevel: 6, forEach: 7, pop: 8, record: 9,
  checkLeft: 10, pushLeft: 11, checkRight: 12, pushRight: 13, endLevel: 14, ret: 15,
} as const
