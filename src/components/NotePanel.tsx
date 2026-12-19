import type { Frame } from '../engine/types'

export default function NotePanel({ frame }: { frame: Frame }) {
  return (
    <div
      className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
      aria-live="polite"
    >
      <p data-testid="note" className="text-lg leading-relaxed sm:text-xl">
        {frame.note}
      </p>
      {frame.done && frame.result !== undefined && (
        <p className="mt-3 inline-block rounded-md bg-green-100 px-3 py-1 font-mono text-sm font-semibold text-green-800 dark:bg-green-500/20 dark:text-green-300">
          Result: {frame.result}
        </p>
      )}
    </div>
  )
}
