// Displayed to the user. tracer.ts mirrors this line by line; keep LINE in sync.
export const code = `def remove_duplicates(nums):
    if not nums:
        return 0
    slow = 0
    for fast in range(1, len(nums)):
        if nums[fast] != nums[slow]:
            slow += 1
            nums[slow] = nums[fast]
    return slow + 1`

export const LINE = { def: 1, empty: 2, retEmpty: 3, init: 4, loop: 5, check: 6, advance: 7, copy: 8, ret: 9 } as const
