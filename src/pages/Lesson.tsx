import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import CodePanel from '../components/CodePanel'
import InputForm from '../components/InputForm'
import NotePanel from '../components/NotePanel'
import Player from '../components/Player'
import PredictPrompt from '../components/PredictPrompt'
import VarsPanel from '../components/VarsPanel'
import type { Frame, Pattern, Problem } from '../engine/types'
import { usePlayer } from '../engine/usePlayer'
import { useCompleted } from '../lib/progress'
import { getPattern, problemKey } from '../patterns'
import StructureView from '../renderers/StructureView'

export default function Lesson() {
  const { id } = useParams()
  const [params, setParams] = useSearchParams()
  const [predictMode, setPredictMode] = useState(false)
  const pattern = getPattern(id)
  if (!pattern) {
    return (
      <p>
        Unknown pattern.{' '}
        <Link to="/" className="text-blue-600 underline">
          Back to all patterns
        </Link>
      </p>
    )
  }
  const problem = pattern.problems.find((p) => p.id === params.get('problem')) ?? pattern.problems[0]

  return (
    <div className="space-y-6">
      <LessonHeader pattern={pattern} />
      <ProblemTabs
        pattern={pattern}
        current={problem.id}
        onSelect={(pid) => setParams(pid === pattern.problems[0].id ? {} : { problem: pid })}
      />
      <ProblemLesson
        key={problemKey(pattern.id, problem.id)}
        pattern={pattern}
        problem={problem}
        predictMode={predictMode}
        setPredictMode={setPredictMode}
      />
    </div>
  )
}

function LessonHeader({ pattern }: { pattern: Pattern }) {
  return (
    <header className="grid gap-4 md:grid-cols-[1fr_auto]">
      <div>
        <p className="text-sm font-medium text-blue-600 dark:text-blue-400">Pattern</p>
        <h1 className="text-3xl font-bold tracking-tight">{pattern.title}</h1>
        <p className="mt-2 max-w-3xl text-slate-600 dark:text-slate-300">{pattern.summary}</p>
      </div>
      <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm md:max-w-xs dark:border-slate-800 dark:bg-slate-900">
        <p className="mb-2 font-semibold">When to use it</p>
        <ul className="space-y-1">
          {pattern.whenToUse.map((w) => (
            <li key={w} className="flex gap-2">
              <span className="text-green-600">✓</span>
              <span>{w}</span>
            </li>
          ))}
        </ul>
      </div>
    </header>
  )
}

type TabsProps = { pattern: Pattern; current: string; onSelect: (id: string) => void }

function ProblemTabs({ pattern, current, onSelect }: TabsProps) {
  const { completed } = useCompleted()
  return (
    <nav aria-label="Problems" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
      {pattern.problems.map((p, i) => {
        const active = p.id === current
        const done = completed.includes(problemKey(pattern.id, p.id))
        return (
          <button
            key={p.id}
            type="button"
            onClick={() => onSelect(p.id)}
            aria-current={active ? 'page' : undefined}
            className={`flex shrink-0 items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm ${
              active
                ? 'border-blue-600 bg-blue-50 font-semibold text-blue-800 dark:border-blue-400 dark:bg-blue-500/15 dark:text-blue-200'
                : 'border-slate-200 bg-white hover:border-slate-400 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-600'
            }`}
          >
            <span className="font-mono text-xs text-slate-400">{i + 1}</span>
            <span>{p.title.replace(/\s*\(LeetCode \d+\)$/, '')}</span>
            {done && <span className="text-green-600" aria-label="completed">✓</span>}
          </button>
        )
      })}
    </nav>
  )
}

type ProblemLessonProps = {
  pattern: Pattern
  problem: Problem
  predictMode: boolean
  setPredictMode: (on: boolean) => void
}

function ProblemLesson({ pattern, problem, predictMode, setPredictMode }: ProblemLessonProps) {
  const [input, setInput] = useState(problem.defaultInput)
  const [runId, setRunId] = useState(0)
  const frames = useMemo(() => problem.trace(input), [problem, input])

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">{problem.title}</h2>
          <p className="text-slate-600 dark:text-slate-300">{problem.description}</p>
        </div>
        <label className="flex cursor-pointer items-center gap-2 text-sm font-medium select-none">
          <input
            type="checkbox"
            role="switch"
            checked={predictMode}
            onChange={(e) => setPredictMode(e.target.checked)}
            className="h-4 w-4 accent-violet-600"
          />
          Predict mode
          <span className="font-normal text-slate-500 dark:text-slate-400">(pause and guess at key steps)</span>
        </label>
      </div>
      {/* Remount on every run so the player and predictions reset. */}
      <Visualizer key={runId} problem={problem} frames={frames} predictMode={predictMode} />
      <InputForm
        fields={problem.inputSchema}
        initial={input}
        defaults={problem.defaultInput}
        onRun={(next) => {
          setInput(next)
          setRunId((n) => n + 1)
        }}
      />
      <CompleteButton id={problemKey(pattern.id, problem.id)} />
    </div>
  )
}

function CompleteButton({ id }: { id: string }) {
  const { completed, setCompleted } = useCompleted()
  const done = completed.includes(id)
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-6 dark:border-slate-800">
      <Link to="/" className="text-sm text-blue-600 hover:underline dark:text-blue-400">
        ← All patterns
      </Link>
      <button
        type="button"
        onClick={() => setCompleted(id, !done)}
        aria-pressed={done}
        className={`rounded-lg px-4 py-2 text-sm font-semibold ${
          done
            ? 'border border-green-600 bg-green-50 text-green-700 hover:bg-green-100 dark:bg-green-500/10 dark:text-green-400'
            : 'bg-green-600 text-white hover:bg-green-700'
        }`}
      >
        {done ? '✓ Completed (undo)' : 'Mark problem as complete'}
      </button>
    </div>
  )
}

type VisualizerProps = { problem: Problem; frames: Frame[]; predictMode: boolean }

function Visualizer({ problem, frames, predictMode }: VisualizerProps) {
  // Frame indices whose prediction has been answered (or skipped) in this run.
  const [answered, setAnswered] = useState<ReadonlySet<number>>(new Set())
  const [score, setScore] = useState({ correct: 0, total: 0 })
  const isPending = useCallback(
    (i: number) => predictMode && frames[i]?.predict !== undefined && !answered.has(i),
    [predictMode, frames, answered],
  )
  const player = usePlayer(frames.length, { holdAt: isPending })
  const frame = frames[player.index]
  const prevFrame = player.index > 0 ? frames[player.index - 1] : undefined
  const pending = isPending(player.index)

  const markAnswered = useCallback((i: number) => setAnswered((s) => new Set(s).add(i)), [])

  // Stepping past an open prompt counts as skipping it.
  const { toggle, seek, prev, index, next: stepNext } = player
  const next = useCallback(() => {
    if (pending) markAnswered(index)
    stepNext()
  }, [pending, markAnswered, index, stepNext])

  // Keyboard: Space = play/pause, ←/→ = step. Leave form fields and focused buttons alone.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const el = e.target instanceof Element ? e.target : document.body
      if (el.closest('input, textarea, select, [contenteditable]')) return
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === ' ') {
        if (el.closest('button')) return // native click handles it
        e.preventDefault()
        toggle()
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        next()
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        prev()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [toggle, next, prev])

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap gap-x-8 gap-y-6 rounded-xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
        {frame.structures.map((s) => (
          <div key={s.id} className={s.kind === 'list' || s.kind === 'map' ? 'min-w-[10rem] flex-1' : s.kind === 'callStack' ? 'min-w-[16rem] flex-[2]' : 'w-full'}>
            <StructureView structure={s} animSeconds={player.animSeconds} />
          </div>
        ))}
      </div>
      <NotePanel frame={frame} />
      {pending && frame.predict && (
        <PredictPrompt
          key={player.index}
          predict={frame.predict}
          onAnswer={(correct) =>
            setScore((s) => ({ correct: s.correct + (correct ? 1 : 0), total: s.total + 1 }))
          }
          onContinue={() => {
            markAnswered(index)
            seek(index + 1)
          }}
        />
      )}
      <Player player={{ ...player, next }} frameCount={frames.length} />
      <p className="hidden text-xs text-slate-500 sm:block dark:text-slate-400">
        Keyboard: <kbd className="font-mono">Space</kbd> play/pause · <kbd className="font-mono">←</kbd>{' '}
        <kbd className="font-mono">→</kbd> step
      </p>
      {predictMode && score.total > 0 && (
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Predictions: {score.correct} / {score.total} correct
        </p>
      )}
      <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
        <CodePanel code={problem.code} line={frame.line} />
        <VarsPanel vars={frame.vars} prevVars={prevFrame?.vars} />
      </div>
    </section>
  )
}
