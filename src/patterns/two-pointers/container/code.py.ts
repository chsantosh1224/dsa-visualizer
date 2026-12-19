// Displayed to the user. tracer.ts mirrors this line by line; keep LINE in sync.
export const code = `def max_area(height):
    l, r = 0, len(height) - 1
    best = 0
    while l < r:
        area = min(height[l], height[r]) * (r - l)
        best = max(best, area)
        if height[l] < height[r]:
            l += 1
        else:
            r -= 1
    return best`

export const LINE = { def: 1, init: 2, best: 3, loop: 4, area: 5, updateBest: 6, check: 7, moveL: 8, moveR: 10, ret: 11 } as const
