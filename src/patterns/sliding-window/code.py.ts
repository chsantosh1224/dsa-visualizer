// Displayed to the user. tracer.ts mirrors this line by line; keep LINE in sync.
export const code = `def length_of_longest_substring(s):
    last_seen = {}
    left = 0
    best = 0
    for right, ch in enumerate(s):
        if ch in last_seen and last_seen[ch] >= left:
            left = last_seen[ch] + 1
        last_seen[ch] = right
        best = max(best, right - left + 1)
    return best`

export const LINE = {
  def: 1,
  initMap: 2,
  initLeft: 3,
  initBest: 4,
  loop: 5,
  checkDup: 6,
  jumpLeft: 7,
  record: 8,
  updateBest: 9,
  returnBest: 10,
} as const
