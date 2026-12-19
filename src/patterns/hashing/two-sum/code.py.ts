// Displayed to the user. tracer.ts mirrors this line by line; keep LINE in sync.
export const code = `def two_sum(nums, target):
    seen = {}
    for i, x in enumerate(nums):
        need = target - x
        if need in seen:
            return [seen[need], i]
        seen[x] = i
    return None`

export const LINE = { def: 1, init: 2, loop: 3, need: 4, check: 5, found: 6, store: 7, none: 8 } as const
