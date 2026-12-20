import type { Frame, GridStructure, ListStructure, Predict, Structure } from '../../../engine/types'
import { CallStack } from '../../shared/callStack'
import { CallTree } from '../../shared/callTree'
import { fmtList } from '../shared'
import { LINE } from './code.py'

export type NQueensInput = { n: number }

export function trace({ n }: NQueensInput): Frame[] {
  const frames: Frame[] = []
  const queens: number[] = [] // queens[row] = col
  const solutions: number[][] = []
  const asked = { attacked: false, safe: false, deadEnd: false }
  // Squares of the row being scanned that have already been checked; attacked ones are greyed.
  // (Greying every attacked square up front would give away the predictions.)
  const cs = new CallStack('stack', "call stack (each call has its own row and col; the board and sets are shared)")
  cs.push(`total_n_queens(n=${n})`)
  const tree = new CallTree('calls', 'recursion tree: one node per place(row) call, labelled with the column its queen took in the row above (crossed out = attacked, pruned)')
  let scan: { row: number; upTo: number } | null = null

  const attacker = (row: number, col: number) => queens.findIndex((c, r) => c === col || r - c === row - col || r + c === row + col)
  const why = (row: number, col: number, r: number) =>
    queens[r] === col ? 'same column' : r - queens[r] === row - col ? 'same diagonal (↘)' : 'same diagonal (↙)'

  function structures(focus?: { row: number; col: number; style: 'active' | 'compare' }, allFound = false): Structure[] {
    const cells = Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => (queens[r] === c ? 'Q' : '.')))
    const marks: GridStructure['marks'] = []
    if (scan && scan.row === queens.length)
      for (let c = 0; c < scan.upTo; c++) if (attacker(scan.row, c) !== -1) marks.push({ r: scan.row, c, style: 'eliminated' })
    queens.forEach((c, r) => marks.push({ r, c, style: allFound ? 'found' : 'visited' }))
    if (focus) {
      marks.push({ r: focus.row, c: focus.col, style: focus.style })
      if (focus.style === 'compare') {
        const r = attacker(focus.row, focus.col)
        marks.push({ r, c: queens[r], style: 'compare' })
      }
    }
    const g: GridStructure = { kind: 'grid', id: 'board', label: `board (${n}×${n}; grey = checked and attacked)`, cells, marks }
    const s: ListStructure = {
      kind: 'list',
      id: 'solutions',
      label: `solutions (${solutions.length}; queen column per row)`,
      items: solutions.map(fmtList),
      highlight: allFound ? [solutions.length - 1] : [],
    }
    return [g, tree.snapshot(), cs.snapshot(), s]
  }
  const vars = (row: number | null, col: number | null) => ({ row, col, 'len(solutions)': solutions.length })

  function place(row: number) {
    tree.enter(row === 0 ? '·' : String(queens[queens.length - 1]))
    cs.push(`place(row=${row})`, row === 0 ? 'line 17: place(0)' : 'line 14: place(row + 1)')
    if (row === n) {
      tree.found()
      solutions.push([...queens])
      frames.push({ line: LINE.full, note: `All ${n} queens are placed and none attack each other. Record this solution.`, vars: vars(row, null), structures: structures(undefined, true) })
      tree.exit()
      cs.pop()
      return
    }
    let placedAny = false
    for (let col = 0; col < n; col++) {
      cs.set({ col })
      scan = { row, upTo: col }
      const a = attacker(row, col)
      const safe = a === -1
      // Ask once about an attacked square and once about a safe one (below the first row).
      const prev = frames.at(-1)!
      if (row > 0 && !prev.predict && ((safe && !asked.safe) || (!safe && !asked.attacked))) {
        asked[safe ? 'safe' : 'attacked'] = true
        prev.predict = {
          prompt: `Queens so far: ${queens.map((c, r) => `(${r}, ${c})`).join(', ')}. Can a queen go at (${row}, ${col})?`,
          options: ["Yes, it's safe", 'No, it is attacked'],
          answerIndex: safe ? 0 : 1,
          explanation: safe
            ? 'No queen shares its column or either diagonal. (Rows are safe by construction: we place one queen per row.)'
            : `The queen at (${a}, ${queens[a]}) attacks it: ${why(row, col, a)}.`,
        }
      }
      const isLast = col === n - 1
      let deadEnd: Predict | undefined
      if (isLast && !safe && !placedAny && row > 0 && !asked.deadEnd) {
        asked.deadEnd = true
        deadEnd = {
          prompt: `No square in row ${row} is safe. What now?`,
          options: [`Undo the queen in row ${row - 1} and try its next column`, 'Start over from row 0', 'Stop: there is no solution'],
          answerIndex: 0,
          explanation: `This is backtracking: the choice in row ${row - 1} led to a dead end, so return to it, remove that queen and try the next column. Earlier rows keep their queens.`,
        }
      }
      if (!safe) tree.prune(String(col))
      frames.push({
        line: LINE.check,
        note: safe
          ? `(${row}, ${col}) is safe: no queen in its column or diagonals.`
          : `(${row}, ${col}) is attacked by the queen at (${a}, ${queens[a]}) (${why(row, col, a)}). Skip.${isLast && !placedAny ? ` That was the last column: row ${row} is a dead end.` : ''}`,
        vars: vars(row, col),
        structures: structures({ row, col, style: safe ? 'active' : 'compare' }),
        predict: deadEnd,
      })
      scan = { row, upTo: col + 1 }
      if (!safe) continue
      placedAny = true
      queens.push(col)
      frames.push({
        line: LINE.place,
        note: `Place a queen at (${row}, ${col}) and record its column and diagonals as taken.`,
        vars: vars(row, col),
        structures: structures(),
      })
      frames.push({ line: LINE.recurse, note: row + 1 < n ? `Move on to row ${row + 1}.` : 'That was the last row.', vars: vars(row, col), structures: structures() })
      place(row + 1)
      queens.pop()
      scan = { row, upTo: col + 1 }
      tree.undo()
      frames.push({
        line: LINE.remove,
        note: `Back in row ${row}: remove the queen at (${row}, ${col}) and try the next column.`,
        vars: vars(row, col),
        structures: structures(),
      })
    }
    tree.exit()
    cs.pop()
  }

  frames.push({
    line: LINE.def,
    note: `Place ${n} queens on a ${n}×${n} board so no two share a row, column or diagonal. Count every way to do it. Put one queen per row, and back up whenever a row has no safe square.`,
    vars: vars(null, null),
    structures: structures(),
  })
  frames.push({ line: LINE.sets, note: 'These sets remember which columns and diagonals are taken, so checking a square is instant.', vars: vars(null, null), structures: structures() })
  frames.push({ line: LINE.board, note: 'Start with an empty board.', vars: vars(null, null), structures: structures() })
  frames.push({ line: LINE.solutions, note: 'solutions will collect every finished board.', vars: vars(null, null), structures: structures() })
  frames.push({ line: LINE.start, note: 'Start filling from row 0.', vars: vars(0, null), structures: structures() })
  place(0)
  frames.push({
    line: LINE.ret,
    note: `Explored every possibility: ${solutions.length} solution${solutions.length === 1 ? '' : 's'} for n = ${n}.`,
    vars: vars(null, null),
    structures: structures(),
    done: true,
    result: String(solutions.length),
  })
  tree.layout(frames)
  return frames
}
