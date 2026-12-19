import { SPEEDS, type PlayerState } from '../engine/usePlayer'

type Props = { player: PlayerState; frameCount: number }

const btn =
  'rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium hover:bg-slate-100 disabled:opacity-40 disabled:hover:bg-white dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800 dark:disabled:hover:bg-slate-900'

export default function Player({ player, frameCount }: Props) {
  const { index, playing, speed } = player
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" className={btn} onClick={player.reset} disabled={player.isFirst} title="Reset">
        ⏮ Reset
      </button>
      <button type="button" className={btn} onClick={player.prev} disabled={player.isFirst} title="Previous step (←)">
        ◀ Prev
      </button>
      <button
        type="button"
        className={`${btn} min-w-[5.5rem] !border-blue-600 !bg-blue-600 !text-white hover:!bg-blue-700`}
        onClick={player.toggle}
        title="Play / pause (Space)"
      >
        {playing ? '❚❚ Pause' : player.isLast ? '↻ Replay' : '▶ Play'}
      </button>
      <button type="button" className={btn} onClick={player.next} disabled={player.isLast} title="Next step (→)">
        Next ▶
      </button>

      <div className="flex overflow-hidden rounded-lg border border-slate-300 dark:border-slate-700" role="group" aria-label="Speed">
        {SPEEDS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => player.setSpeed(s)}
            aria-pressed={speed === s}
            className={`px-2.5 py-2 text-sm ${
              speed === s
                ? 'bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-900'
                : 'bg-white hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-800'
            }`}
          >
            {s}x
          </button>
        ))}
      </div>

      <div className="flex min-w-[12rem] flex-1 items-center gap-3">
        <input
          type="range"
          min={0}
          max={Math.max(frameCount - 1, 0)}
          value={index}
          onChange={(e) => {
            player.setPlaying(false)
            player.seek(Number(e.target.value))
          }}
          className="flex-1 accent-blue-600"
          aria-label="Step"
        />
        <span className="font-mono text-sm whitespace-nowrap text-slate-600 tabular-nums dark:text-slate-400">
          step {index + 1} / {frameCount}
        </span>
      </div>
    </div>
  )
}
