import { useEffect, useMemo } from 'react'
import { Link, useParams } from 'react-router'
import CodePanel from '../components/CodePanel'
import NotePanel from '../components/NotePanel'
import Player from '../components/Player'
import VarsPanel from '../components/VarsPanel'
import type { Frame, Pattern } from '../engine/types'
import { usePlayer } from '../engine/usePlayer'
import { getPattern } from '../patterns'
import StructureView from '../renderers/StructureView'

export default function Lesson() {
  const { id } = useParams()
  const pattern = getPattern(id)
  if (!pattern) {
    return (
      <p>
        Unknown pattern. <Link to="/" className="text-blue-600 underline">Back to all patterns</Link>
      </p>
    )
  }
  return <LessonContent key={pattern.id} pattern={pattern} />
}

function LessonContent({ pattern }: { pattern: Pattern }) {
  const frames = useMemo(() => pattern.trace(pattern.defaultInput), [pattern])
  return (
    <div className="space-y-6">
      <LessonHeader pattern={pattern} />
      <Visualizer pattern={pattern} frames={frames} />
    </div>
  )
}

function LessonHeader({ pattern }: { pattern: Pattern }) {
  return (
    <header className="grid gap-4 md:grid-cols-[1fr_auto]">
      <div>
        <p className="text-sm font-medium text-blue-600 dark:text-blue-400">{pattern.problem}</p>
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

function Visualizer({ pattern, frames }: { pattern: Pattern; frames: Frame[] }) {
  const player = usePlayer(frames.length)
  const frame = frames[player.index]
  const prevFrame = player.index > 0 ? frames[player.index - 1] : undefined

  // Keyboard: Space = play/pause, ←/→ = step. Leave form fields and focused buttons alone.
  const { toggle, next, prev } = player
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const el = e.target as HTMLElement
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
      <div className="space-y-6 rounded-xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
        {frame.structures.map((s) => (
          <StructureView key={s.id} structure={s} animSeconds={player.animSeconds} />
        ))}
      </div>
      <NotePanel frame={frame} />
      <Player player={player} frameCount={frames.length} />
      <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
        <CodePanel code={pattern.code} line={frame.line} />
        <VarsPanel vars={frame.vars} prevVars={prevFrame?.vars} />
      </div>
    </section>
  )
}
