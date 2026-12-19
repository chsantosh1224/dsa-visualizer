// Displayed to the user. tracer.ts mirrors this line by line; keep LINE in sync.
export const code = `def binary_search(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        elif nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1`

export const LINE = {
  def: 1,
  init: 2,
  loop: 3,
  mid: 4,
  checkEqual: 5,
  returnFound: 6,
  checkLess: 7,
  moveLo: 8,
  moveHi: 10,
  returnMissing: 11,
} as const
