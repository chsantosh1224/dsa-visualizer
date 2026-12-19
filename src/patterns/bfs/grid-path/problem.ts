import type { Problem } from '../../../engine/types'
import { code } from './code.py'
import { trace, validateMaze } from './tracer'

export const gridPath: Problem = {
  id: 'grid-path',
  title: 'Shortest Path in a Grid',
  description: 'Find the fewest steps from S to E, moving up, down, left or right and never through a wall (#).',
  code,
  inputSchema: [
    {
      name: 'grid',
      label: 'Maze',
      type: 'grid',
      allowedChars: 'SE.#',
      placeholder: 'S..#\n.#..\n...E',
      hint: 'One row per line. S start, E end, . open, # wall. Up to 8×8.',
      validate: validateMaze,
    },
  ],
  defaultInput: {
    grid: ['S..#....', '.#.#.##.', '.#...#..', '.####.#.', '......#E'].map((r) => [...r]),
  },
  trace,
}
