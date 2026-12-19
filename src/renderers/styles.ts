import type { MarkStyle } from '../engine/types'

// Each pointer name gets its own colour. Avoids blue (window), amber (compare) and green (found).
const POINTER_COLORS: Record<string, string> = {
  l: '#7c3aed',
  left: '#7c3aed',
  lo: '#7c3aed',
  slow: '#7c3aed',
  start: '#7c3aed',
  r: '#db2777',
  right: '#db2777',
  hi: '#db2777',
  fast: '#db2777',
  mid: '#0891b2',
  i: '#0891b2',
  node: '#0891b2',
  x: '#0891b2',
  a: '#0891b2',
  j: '#db2777',
}

export function pointerColor(p: { name: string; color?: string }): string {
  return p.color ?? POINTER_COLORS[p.name] ?? '#475569'
}

/** Mark styles that colour a cell, highest priority first. In arrays 'window' is drawn as a band instead. */
export const CELL_STYLE_PRIORITY: MarkStyle[] = ['found', 'compare', 'active', 'visited', 'window', 'eliminated']

export const CELL_CLASSES: Record<MarkStyle | 'default', string> = {
  default: 'bg-white border-slate-300 dark:bg-slate-900 dark:border-slate-600',
  found: 'bg-green-200 border-green-600 dark:bg-green-600/40 dark:border-green-400',
  compare: 'bg-amber-200 border-amber-500 dark:bg-amber-500/35 dark:border-amber-400',
  active: 'bg-sky-100 border-sky-500 dark:bg-sky-500/25 dark:border-sky-400',
  visited: 'bg-teal-100 border-teal-500 dark:bg-teal-500/25 dark:border-teal-500',
  window: 'bg-blue-100 border-blue-500 dark:bg-blue-500/20 dark:border-blue-400',
  eliminated: 'bg-slate-200 border-slate-300 opacity-40 dark:bg-slate-800 dark:border-slate-700',
}

/** Highest-priority style among several marks on one cell or node. */
export function pickStyle(styles: MarkStyle[]): MarkStyle | 'default' {
  for (const s of CELL_STYLE_PRIORITY) if (styles.includes(s)) return s
  return 'default'
}

export const LABEL_CLASS = 'mb-1 text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400'
