// Displayed to the user. tracer.ts mirrors this line by line; keep LINE in sync.
export const code = `def num_islands(grid):
    count = 0
    for r in range(len(grid)):
        for c in range(len(grid[0])):
            if grid[r][c] == '1':
                count += 1
                sink(grid, r, c)
    return count

def sink(grid, r, c):
    if not in_bounds(r, c) or grid[r][c] != '1':
        return
    grid[r][c] = '0'
    for dr, dc in [(1, 0), (-1, 0), (0, 1), (0, -1)]:
        sink(grid, r + dr, c + dc)`

export const LINE = { def: 1, count: 2, scan: 5, inc: 6, callSink: 7, ret: 8, sinkCheck: 11, sinkMark: 13, sinkRecurse: 15 } as const
