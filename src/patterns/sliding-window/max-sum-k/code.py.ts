// Displayed to the user. tracer.ts mirrors this line by line; keep LINE in sync.
export const code = `def max_sum(nums, k):
    if k <= 0 or k > len(nums):
        return None
    window = sum(nums[:k])
    best = window
    for right in range(k, len(nums)):
        window += nums[right] - nums[right - k]
        best = max(best, window)
    return best`

export const LINE = { def: 1, guard: 2, retNone: 3, first: 4, best: 5, loop: 6, slide: 7, updateBest: 8, ret: 9 } as const
