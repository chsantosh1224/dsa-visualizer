import type { VarValue } from '../engine/types'

type Props = { vars: Record<string, VarValue>; prevVars?: Record<string, VarValue> }

/** Show values the way Python would print them. */
function formatVar(v: VarValue): string {
  if (v === null) return 'None'
  if (typeof v === 'boolean') return v ? 'True' : 'False'
  if (typeof v === 'string') return `'${v}'`
  if (v === Infinity) return 'inf'
  if (v === -Infinity) return '-inf'
  return String(v)
}

export default function VarsPanel({ vars, prevVars }: Props) {
  const names = Object.keys(vars)
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="border-b border-slate-200 px-4 py-2 text-xs font-semibold tracking-wide text-slate-500 uppercase dark:border-slate-800 dark:text-slate-400">
        Variables
      </div>
      {names.length === 0 ? (
        <p className="px-4 py-3 text-sm text-slate-500 italic">No variables yet.</p>
      ) : (
        <table className="w-full font-mono text-sm">
          <tbody>
            {names.map((name) => {
              const changed = prevVars !== undefined && prevVars[name] !== vars[name]
              return (
                <tr key={name} className="border-b border-slate-100 last:border-0 dark:border-slate-800">
                  <td className="w-1/3 px-4 py-1.5 text-slate-500 dark:text-slate-400">{name}</td>
                  <td
                    className={`px-4 py-1.5 font-semibold transition-colors ${
                      changed ? 'bg-amber-100 dark:bg-amber-500/20' : ''
                    }`}
                  >
                    {formatVar(vars[name])}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      )}
    </div>
  )
}
