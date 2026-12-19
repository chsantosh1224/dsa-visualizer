// Displayed to the user. tracer.ts mirrors this line by line; keep LINE in sync.
export const code = `def search_insert(nums, target):
    lo, hi = 0, len(nums)
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid
    return lo`

export const LINE = { def: 1, init: 2, loop: 3, mid: 4, check: 5, moveLo: 6, moveHi: 8, ret: 9 } as const
