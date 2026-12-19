// Displayed to the user. tracer.ts mirrors this line by line; keep LINE in sync.
export const code = `def min_sub_array_len(target, nums):
    left = 0
    total = 0
    best = float('inf')
    for right in range(len(nums)):
        total += nums[right]
        while total >= target:
            best = min(best, right - left + 1)
            total -= nums[left]
            left += 1
    return 0 if best == float('inf') else best`

export const LINE = { def: 1, left: 2, total: 3, best: 4, loop: 5, add: 6, whileCheck: 7, record: 8, remove: 9, shrink: 10, ret: 11 } as const
