// Displayed to the user. tracer.ts mirrors this line by line; keep LINE in sync.
export const code = `def shortest_path(grid, start, end):
    queue = deque([(start, 0)])
    seen = {start}
    while queue:
        (r, c), dist = queue.popleft()
        if (r, c) == end:
            return dist
        for dr, dc in [(1, 0), (-1, 0), (0, 1), (0, -1)]:
            nr, nc = r + dr, c + dc
            if in_bounds(nr, nc) and grid[nr][nc] != '#' \\
                    and (nr, nc) not in seen:
                seen.add((nr, nc))
                queue.append(((nr, nc), dist + 1))
    return -1`

export const LINE = { def: 1, init: 2, seen: 3, loop: 4, pop: 5, check: 6, ret: 7, dirs: 8, neighbor: 9, test: 10, add: 13, retMissing: 14 } as const
