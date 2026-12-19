import type { Frame, GridStructure, MarkStyle } from '../../../engine/types'
import { valuePredict } from '../shared'
import { LINE } from './code.py'

export type LcsInput = { a: string; b: string }

export function trace({ a, b }: LcsInput): Frame[] {
  const A = [...a]
  const B = [...b]
  const m = A.length
  const n = B.length
  const frames: Frame[] = []
  const dp = Array.from({ length: m + 1 }, () => Array<number>(n + 1).fill(0))
  const done = Array.from({ length: m + 1 }, (_, r) => Array.from({ length: n + 1 }, (_, c) => r === 0 || c === 0))
  let cur: [number, number] | null = null
  const asked = { match: false, skip: false }

  function grid(extra: [number, number, MarkStyle][] = []): GridStructure {
    const marks: GridStructure['marks'] = []
    done.forEach((row, r) => row.forEach((d, c) => d && marks.push({ r, c, style: 'visited' })))
    if (cur) marks.push({ r: cur[0], c: cur[1], style: 'active' })
    for (const [r, c, style] of extra) marks.push({ r, c, style })
    return {
      kind: 'grid',
      id: 'dp',
      label: 'dp[i][j] = LCS length of a[:i] and b[:j] (rows: a, columns: b; blank = not filled yet)',
      cells: dp.map((row, r) => row.map((v, c) => (done[r][c] ? String(v) : ''))),
      marks,
      rowLabels: ['·', ...A],
      colLabels: ['·', ...B],
    }
  }
  const vars = () => ({ i: cur ? cur[0] : null, j: cur ? cur[1] : null })

  frames.push({
    line: LINE.def,
    note: `Find the longest sequence of characters that appears in both "${a}" and "${b}" in the same order (not necessarily side by side). Each cell of the table answers the question for two prefixes, built from cells above and to the left.`,
    vars: {},
    structures: [grid()],
  })
  frames.push({ line: LINE.sizes, note: `m = ${m}, n = ${n}.`, vars: { m, n }, structures: [grid()] })
  frames.push({ line: LINE.init, note: 'Row 0 and column 0 are 0: an empty prefix has nothing in common with anything.', vars: { m, n }, structures: [grid()] })

  for (let i = 1; i <= m; i++) {
    cur = null
    frames.push({ line: LINE.row, note: `Row ${i}: prefixes of a ending with '${A[i - 1]}'.`, vars: { i, j: null }, structures: [grid()] })
    for (let j = 1; j <= n; j++) {
      cur = [i, j]
      const same = A[i - 1] === B[j - 1]
      const value = same ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1])
      const key = same ? 'match' : 'skip'
      const ask = !asked[key] && (same ? true : dp[i - 1][j] !== dp[i][j - 1] || dp[i - 1][j] > 0)
      if (ask) asked[key] = true
      const deps: [number, number, MarkStyle][] = same ? [[i - 1, j - 1, 'compare']] : [[i - 1, j, 'compare'], [i, j - 1, 'compare']]
      frames.push({
        line: LINE.check,
        note: `a[${i - 1}] = '${A[i - 1]}', b[${j - 1}] = '${B[j - 1]}': ${same ? 'the same character.' : 'different.'}`,
        vars: vars(),
        structures: [grid(deps)],
        predict: ask
          ? valuePredict(
              same
                ? `'${A[i - 1]}' matches. The diagonal cell dp[${i - 1}][${j - 1}] = ${dp[i - 1][j - 1]}, up = ${dp[i - 1][j]}, left = ${dp[i][j - 1]}. What is dp[${i}][${j}]?`
                : `'${A[i - 1]}' ≠ '${B[j - 1]}'. Up = ${dp[i - 1][j]}, left = ${dp[i][j - 1]}, diagonal = ${dp[i - 1][j - 1]}. What is dp[${i}][${j}]?`,
              value,
              same ? [Math.max(dp[i - 1][j], dp[i][j - 1]), dp[i - 1][j] + dp[i][j - 1], value + 1] : [dp[i - 1][j - 1] + 1, dp[i - 1][j] + dp[i][j - 1], value + 1],
              same
                ? `A shared character extends the best answer for both prefixes without it: diagonal + 1 = ${value}.`
                : `The two last characters can't both be used, so drop one of them: the better of up (drop '${A[i - 1]}') and left (drop '${B[j - 1]}') = ${value}.`,
              i + j,
            )
          : undefined,
      })
      dp[i][j] = value
      done[i][j] = true
      frames.push({
        line: same ? LINE.match : LINE.skip,
        note: same
          ? `Use the match: dp[${i}][${j}] = diagonal ${dp[i - 1][j - 1]} + 1 = ${value}.`
          : `Skip one character: dp[${i}][${j}] = max(up ${dp[i - 1][j]}, left ${dp[i][j - 1]}) = ${value}.`,
        vars: vars(),
        structures: [grid([...deps, [i, j, 'found']])],
      })
    }
  }
  cur = null

  // Walk back from the corner to show one longest common subsequence.
  const path: [number, number, MarkStyle][] = []
  const letters: string[] = []
  for (let i = m, j = n; i > 0 && j > 0; ) {
    if (A[i - 1] === B[j - 1]) {
      path.push([i, j, 'found'])
      letters.unshift(A[i - 1])
      i--
      j--
    } else if (dp[i - 1][j] >= dp[i][j - 1]) i--
    else j--
  }
  frames.push({
    line: LINE.ret,
    note: dp[m][n]
      ? `The answer is dp[${m}][${n}] = ${dp[m][n]}. Walking back through the table gives one such sequence: "${letters.join('')}" (green cells are its matches).`
      : `The strings share no characters in order. The answer is 0.`,
    vars: { m, n },
    structures: [grid(path)],
    done: true,
    result: String(dp[m][n]),
  })
  return frames
}
