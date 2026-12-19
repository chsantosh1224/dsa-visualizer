// Displayed to the user. tracer.ts mirrors this line by line; keep LINE in sync.
export const code = `def has_cycle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            return True
    return False`

export const LINE = { def: 1, init: 2, loop: 3, slow: 4, fast: 5, check: 6, yes: 7, no: 8 } as const
