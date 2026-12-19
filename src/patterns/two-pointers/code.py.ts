// Displayed to the user. tracer.ts mirrors this line by line; keep LINE in sync.
export const code = `def two_sum(nums, target):
    l, r = 0, len(nums) - 1
    while l < r:
        s = nums[l] + nums[r]
        if s == target:
            return [l, r]
        elif s < target:
            l += 1
        else:
            r -= 1
    return None`

export const LINE = {
  def: 1,
  init: 2,
  loop: 3,
  sum: 4,
  checkEqual: 5,
  returnFound: 6,
  checkLess: 7,
  moveLeft: 8,
  moveRight: 10,
  returnNone: 11,
} as const
