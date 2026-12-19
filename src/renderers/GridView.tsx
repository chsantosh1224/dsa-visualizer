import type { CSSProperties } from 'react'
import type { GridStructure, MarkStyle } from '../engine/types'
import { CELL_CLASSES, LABEL_CLASS, pickStyle } from './styles'

type Props = { structure: GridStructure; animSeconds: number }

const WALL = 'bg-slate-700 border-slate-700 dark:bg-slate-600 dark:border-slate-500'

function display(v: string) {
  if (v === '.' || v === '#') return ''
  if (v === 'Q') return '♛'
  return v
}

export default function GridView({ structure: s, animSeconds }: Props) {
  const rows = s.cells.length
  const cols = rows > 0 ? s.cells[0].length : 0
  const marks = new Map<string, MarkStyle[]>()
  for (const m of s.marks) marks.set(`${m.r},${m.c}`, [...(marks.get(`${m.r},${m.c}`) ?? []), m.style])

  const style: CSSProperties = {
    ['--cell' as string]: `clamp(1.9rem, calc((100vw - 5rem) / ${Math.max(cols, 1)}), 3rem)`,
    gridTemplateColumns: `1.25rem repeat(${cols}, var(--cell))`,
  }

  return (
    <div>
      <div className={LABEL_CLASS}>{s.label}</div>
      <div className="overflow-x-auto pb-1">
        <div className="inline-grid gap-1" style={style}>
          <div />
          {Array.from({ length: cols }, (_, c) => (
            <div key={`h-${c}`} className={`text-center font-mono text-slate-400 ${s.colLabels ? 'text-xs font-semibold' : 'text-[0.65rem]'}`}>
              {s.colLabels?.[c] ?? c}
            </div>
          ))}
          {s.cells.map((row, r) => [
            <div key={`r-${r}`} className={`flex items-center font-mono text-slate-400 ${s.rowLabels ? 'text-xs font-semibold' : 'text-[0.65rem]'}`}>
              {s.rowLabels?.[r] ?? r}
            </div>,
            ...row.map((v, c) => {
              const st = pickStyle(marks.get(`${r},${c}`) ?? [])
              const wall = v === '#'
              return (
                <div
                  key={`${r}-${c}`}
                  data-testid={`${s.id}-cell-${r}-${c}`}
                  data-style={st}
                  className={`flex aspect-square items-center justify-center rounded-md border-2 font-mono font-semibold transition-all ${
                    wall ? WALL : CELL_CLASSES[st]
                  } ${v === 'Q' ? 'text-violet-700 dark:text-violet-300' : ''}`}
                  style={{
                    width: 'var(--cell)',
                    fontSize: v === 'Q' ? 'calc(var(--cell) * 0.55)' : 'calc(var(--cell) * 0.36)',
                    transitionDuration: `${animSeconds}s`,
                  }}
                >
                  {display(v)}
                </div>
              )
            }),
          ])}
        </div>
      </div>
    </div>
  )
}
