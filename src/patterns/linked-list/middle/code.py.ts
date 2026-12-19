// Displayed to the user. tracer.ts mirrors this line by line; keep LINE in sync.
export const code = `def middle_node(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
    return slow`

export const LINE = { def: 1, init: 2, loop: 3, slow: 4, fast: 5, ret: 6 } as const
