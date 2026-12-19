// Displayed to the user. tracer.ts mirrors this line by line; keep LINE in sync.
export const code = `def permute(nums):
    result, path = [], []
    used = [False] * len(nums)
    def backtrack():
        if len(path) == len(nums):
            result.append(path[:])
            return
        for i in range(len(nums)):
            if used[i]:
                continue
            used[i] = True
            path.append(nums[i])
            backtrack()
            path.pop()
            used[i] = False
    backtrack()
    return result`

export const LINE = { def: 1, init: 2, used: 3, record: 6, skip: 10, choose: 12, recurse: 13, undo: 15, start: 16, ret: 17 } as const
