// Displayed to the user. tracer.ts mirrors this line by line; keep LINE in sync.
export const code = `def is_valid(s):
    pairs = {')': '(', ']': '[', '}': '{'}
    stack = []
    for ch in s:
        if ch in pairs:
            if not stack or stack[-1] != pairs[ch]:
                return False
            stack.pop()
        else:
            stack.append(ch)
    return not stack`

export const LINE = { def: 1, pairs: 2, stack: 3, loop: 4, isClose: 5, check: 6, fail: 7, pop: 8, push: 10, ret: 11 } as const
