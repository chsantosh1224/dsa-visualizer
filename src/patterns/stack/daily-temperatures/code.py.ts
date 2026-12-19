// Displayed to the user. tracer.ts mirrors this line by line; keep LINE in sync.
export const code = `def daily_temperatures(temps):
    answer = [0] * len(temps)
    stack = []  # indices still waiting for a warmer day
    for i, t in enumerate(temps):
        while stack and temps[stack[-1]] < t:
            j = stack.pop()
            answer[j] = i - j
        stack.append(i)
    return answer`

export const LINE = { def: 1, answer: 2, stack: 3, loop: 4, whileCheck: 5, pop: 6, record: 7, push: 8, ret: 9 } as const
