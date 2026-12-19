// Displayed to the user. tracer.ts mirrors this line by line; keep LINE in sync.
export const code = `def longest_consecutive(nums):
    num_set = set(nums)
    best = 0
    for x in num_set:
        if x - 1 not in num_set:
            length = 1
            while x + length in num_set:
                length += 1
            best = max(best, length)
    return best`

export const LINE = { def: 1, set: 2, best: 3, loop: 4, isStart: 5, len1: 6, extend: 7, inc: 8, updateBest: 9, ret: 10 } as const
