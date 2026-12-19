// Displayed to the user. tracer.ts mirrors this line by line; keep LINE in sync.
export const code = `def subsets(nums):
    result, path = [], []
    def backtrack(start):
        result.append(path[:])
        for i in range(start, len(nums)):
            path.append(nums[i])
            backtrack(i + 1)
            path.pop()
    backtrack(0)
    return result`

export const LINE = { def: 1, init: 2, record: 4, loop: 5, choose: 6, recurse: 7, undo: 8, start: 9, ret: 10 } as const
