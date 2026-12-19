// Displayed to the user. tracer.ts mirrors this line by line; keep LINE in sync.
export const code = `def total_n_queens(n):
    cols, diag1, diag2 = set(), set(), set()
    board = [['.'] * n for _ in range(n)]
    solutions = []
    def place(row):
        if row == n:
            solutions.append([''.join(r) for r in board])
            return
        for col in range(n):
            if col in cols or row - col in diag1 or row + col in diag2:
                continue
            board[row][col] = 'Q'
            cols.add(col); diag1.add(row - col); diag2.add(row + col)
            place(row + 1)
            board[row][col] = '.'
            cols.remove(col); diag1.remove(row - col); diag2.remove(row + col)
    place(0)
    return len(solutions)`

export const LINE = { def: 1, sets: 2, board: 3, solutions: 4, full: 7, check: 10, place: 13, recurse: 14, remove: 16, start: 17, ret: 18 } as const
