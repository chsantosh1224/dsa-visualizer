import { useState, type FormEvent } from 'react'
import type { InputField } from '../engine/types'
import { formatInput, parseInput } from '../lib/parseInput'

type Props = {
  fields: InputField[]
  initial: Record<string, unknown>
  defaults: Record<string, unknown>
  onRun: (input: Record<string, unknown>) => void
}

export default function InputForm({ fields, initial, defaults, onRun }: Props) {
  const [raw, setRaw] = useState(() => formatInput(fields, initial))
  const [errors, setErrors] = useState<Record<string, string>>({})

  function submit(e: FormEvent) {
    e.preventDefault()
    const r = parseInput(fields, raw)
    if (r.ok) {
      setErrors({})
      onRun(r.values)
    } else {
      setErrors(r.errors)
    }
  }

  function resetToExample() {
    setRaw(formatInput(fields, defaults))
    setErrors({})
    onRun(defaults)
  }

  return (
    <form
      onSubmit={submit}
      className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
      noValidate
    >
      <p className="mb-3 text-sm font-semibold">Try your own input</p>
      <div className="flex flex-wrap items-start gap-3">
        {fields.map((f) => (
          <label key={f.name} className={`flex flex-col gap-1 text-sm ${f.type === 'number' ? 'w-28' : f.type === 'grid' ? 'w-56' : 'min-w-[14rem] flex-1'}`}>
            <span className="text-slate-600 dark:text-slate-400">{f.label}</span>
            {f.type === 'grid' ? (
              <textarea
                name={f.name}
                value={raw[f.name] ?? ''}
                placeholder={f.placeholder}
                rows={Math.min(Math.max((raw[f.name] ?? '').split('\n').length, 3), 9)}
                onChange={(e) => setRaw({ ...raw, [f.name]: e.target.value })}
                aria-invalid={Boolean(errors[f.name])}
                className={`rounded-lg border bg-white px-3 py-2 font-mono leading-snug tracking-[0.3em] dark:bg-slate-950 ${
                  errors[f.name] ? 'border-red-500' : 'border-slate-300 dark:border-slate-700'
                }`}
                autoComplete="off"
                spellCheck={false}
              />
            ) : (
              <input
                name={f.name}
                value={raw[f.name] ?? ''}
                placeholder={f.placeholder}
                onChange={(e) => setRaw({ ...raw, [f.name]: e.target.value })}
                aria-invalid={Boolean(errors[f.name])}
                className={`rounded-lg border bg-white px-3 py-2 font-mono dark:bg-slate-950 ${
                  errors[f.name] ? 'border-red-500' : 'border-slate-300 dark:border-slate-700'
                }`}
                autoComplete="off"
                spellCheck={false}
              />
            )}
            {f.hint && !errors[f.name] && <span className="text-xs text-slate-500 dark:text-slate-400">{f.hint}</span>}
            {errors[f.name] && <span className="text-xs text-red-600 dark:text-red-400">{errors[f.name]}</span>}
          </label>
        ))}
        <div className="flex gap-2 self-end">
          <button type="submit" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">
            Run
          </button>
          <button
            type="button"
            onClick={resetToExample}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
          >
            Use example
          </button>
        </div>
      </div>
    </form>
  )
}
