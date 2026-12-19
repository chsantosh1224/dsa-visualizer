export type Cell = [number, number]

export const DIRS: Cell[] = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
]

export const DIR_NAMES = ['down', 'up', 'right', 'left']

export function inBounds(grid: unknown[][], r: number, c: number) {
  return r >= 0 && r < grid.length && c >= 0 && c < (grid[0]?.length ?? 0)
}

export const fmt = ([r, c]: Cell) => `(${r}, ${c})`

export function findChar(grid: string[][], ch: string): Cell | null {
  for (let r = 0; r < grid.length; r++)
    for (let c = 0; c < grid[r].length; c++) if (grid[r][c] === ch) return [r, c]
  return null
}

export function countChar(grid: string[][], ch: string) {
  return grid.flat().filter((x) => x === ch).length
}
