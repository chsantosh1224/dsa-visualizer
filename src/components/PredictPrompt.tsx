import { useState } from 'react'
import type { Predict } from '../engine/types'

type Props = {
  predict: Predict
  onAnswer: (correct: boolean) => void
  onContinue: () => void
}

export default function PredictPrompt({ predict, onAnswer, onContinue }: Props) {
  const [picked, setPicked] = useState<number | null>(null)
  const answered = picked !== null
  const correct = picked === predict.answerIndex

  return (
    <div
      className="rounded-xl border-2 border-violet-500 bg-violet-50 p-4 dark:bg-violet-500/10"
      role="dialog"
      aria-label="Predict the next step"
    >
      <p className="text-xs font-semibold tracking-wide text-violet-700 uppercase dark:text-violet-300">
        Predict: what happens next?
      </p>
      <p className="mt-1 text-lg font-medium">{predict.prompt}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {predict.options.map((opt, i) => {
          const isAnswer = i === predict.answerIndex
          const state = !answered ? 'idle' : isAnswer ? 'right' : i === picked ? 'wrong' : 'dim'
          return (
            <button
              key={opt}
              type="button"
              disabled={answered}
              onClick={() => {
                setPicked(i)
                onAnswer(i === predict.answerIndex)
              }}
              className={`rounded-lg border-2 px-4 py-2 text-sm font-medium ${
                {
                  idle: 'border-violet-300 bg-white hover:border-violet-500 dark:border-violet-500/50 dark:bg-slate-900',
                  right: 'border-green-600 bg-green-100 dark:bg-green-500/20',
                  wrong: 'border-red-500 bg-red-100 dark:bg-red-500/20',
                  dim: 'border-slate-200 opacity-50 dark:border-slate-700',
                }[state]
              }`}
            >
              {opt}
            </button>
          )
        })}
      </div>
      {answered && (
        <div className="mt-3 space-y-3">
          <p className={correct ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}>
            <strong>{correct ? 'Correct!' : 'Not quite.'}</strong> {predict.explanation}
          </p>
          <button
            type="button"
            autoFocus
            onClick={onContinue}
            className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700"
          >
            Continue →
          </button>
        </div>
      )}
    </div>
  )
}
