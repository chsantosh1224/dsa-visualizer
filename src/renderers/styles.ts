import type { PointerMark, RangeMark } from '../engine/types'

// Each pointer name gets its own colour. Avoids blue (window), amber (compare) and green (found).
const POINTER_COLORS: Record<string, string> = {
  l: '#7c3aed',
  left: '#7c3aed',
  lo: '#7c3aed',
  r: '#db2777',
  right: '#db2777',
  hi: '#db2777',
  mid: '#0891b2',
}

export function pointerColor(p: PointerMark): string {
  return p.color ?? POINTER_COLORS[p.name] ?? '#475569'
}

/** Ranges that colour individual cells, highest priority first. 'window' is drawn as a band instead. */
export const CELL_STYLE_PRIORITY: RangeMark['style'][] = ['found', 'compare', 'active', 'eliminated']

export const CELL_CLASSES: Record<RangeMark['style'] | 'default', string> = {
  default: 'bg-white border-slate-300 dark:bg-slate-900 dark:border-slate-600',
  found: 'bg-green-200 border-green-600 dark:bg-green-600/40 dark:border-green-400',
  compare: 'bg-amber-200 border-amber-500 dark:bg-amber-500/35 dark:border-amber-400',
  active: 'bg-sky-100 border-sky-500 dark:bg-sky-500/25 dark:border-sky-400',
  eliminated: 'bg-slate-200 border-slate-300 opacity-40 dark:bg-slate-800 dark:border-slate-700',
  window: '',
}
