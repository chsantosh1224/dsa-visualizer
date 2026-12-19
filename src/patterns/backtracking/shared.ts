export const fmtList = (xs: (number | string)[]) => `[${xs.join(', ')}]`
export const fmtLists = (xss: (number | string)[][]) => `[${xss.map(fmtList).join(', ')}]`

/** Remove duplicates, keeping the first occurrence of each value. */
export const unique = (nums: number[]) => [...new Set(nums)]

/** Options for "what does path become after the pop?", correct answer first. */
export function popOptions(path: number[], next: number | undefined) {
  const correct = fmtList(path.slice(0, -1))
  const opts = [correct, fmtList([]), fmtList(next === undefined ? path : [...path, next]), fmtList(path)]
  return [...new Set(opts)].slice(0, 3)
}
