import { Link } from 'react-router'
import { useCompleted } from '../lib/progress'
import { comingSoon, patterns } from '../patterns'

export default function Home() {
  const { completed } = useCompleted()
  const doneCount = patterns.filter((p) => completed.includes(p.id)).length

  return (
    <div className="space-y-8">
      <section className="max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Learn DSA patterns by watching them run</h1>
        <p className="mt-3 text-lg text-slate-600 dark:text-slate-300">
          Step through each algorithm, see why every move happens, predict the next step, and try it on your own input.
        </p>
        <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
          {doneCount} of {patterns.length} patterns completed
        </p>
      </section>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {patterns.map((p) => {
          const done = completed.includes(p.id)
          return (
            <li key={p.id}>
              <Link
                to={`/pattern/${p.id}`}
                className="group flex h-full flex-col rounded-xl border border-slate-200 bg-white p-5 transition hover:-translate-y-0.5 hover:border-blue-500 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-400"
              >
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-lg font-semibold group-hover:text-blue-600 dark:group-hover:text-blue-400">{p.title}</h2>
                  {done && (
                    <span
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-green-600 text-sm text-white"
                      title="Completed"
                      aria-label="Completed"
                    >
                      ✓
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{p.problem}</p>
                <p className="mt-3 line-clamp-3 text-sm text-slate-600 dark:text-slate-300">{p.summary}</p>
              </Link>
            </li>
          )
        })}
        {comingSoon.map((title) => (
          <li
            key={title}
            aria-disabled
            className="flex flex-col rounded-xl border border-dashed border-slate-300 p-5 opacity-60 dark:border-slate-700"
          >
            <h2 className="text-lg font-semibold">{title}</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Coming soon</p>
          </li>
        ))}
      </ul>
    </div>
  )
}
