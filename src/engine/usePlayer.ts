import { useCallback, useEffect, useState } from 'react'

export const SPEEDS = [0.5, 1, 2] as const
export type Speed = (typeof SPEEDS)[number]

/** Delay between frames at 1x speed. */
export const BASE_STEP_MS = 1200
/** Animation length at 1x speed. */
export const BASE_ANIM_MS = 300

type Options = {
  /**
   * Return true to stop auto-play from leaving frame `index`
   * (used by predict mode to wait for an answer).
   */
  holdAt?: (index: number) => boolean
}

/** Playback state for a list of frames. Remount (via `key`) to reset for new frames. */
export function usePlayer(frameCount: number, { holdAt }: Options = {}) {
  const last = Math.max(frameCount - 1, 0)
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState<Speed>(1)

  const held = holdAt?.(index) ?? false

  useEffect(() => {
    if (!playing || held) return
    if (index >= last) {
      setPlaying(false)
      return
    }
    const t = setTimeout(() => setIndex((i) => Math.min(i + 1, last)), BASE_STEP_MS / speed)
    return () => clearTimeout(t)
  }, [playing, held, index, last, speed])

  const seek = useCallback((i: number) => setIndex(Math.max(0, Math.min(i, last))), [last])
  const next = useCallback(() => {
    setPlaying(false)
    setIndex((i) => Math.min(i + 1, last))
  }, [last])
  const prev = useCallback(() => {
    setPlaying(false)
    setIndex((i) => Math.max(i - 1, 0))
  }, [])
  const reset = useCallback(() => {
    setPlaying(false)
    setIndex(0)
  }, [])
  const toggle = useCallback(() => {
    setPlaying((p) => {
      if (!p && index >= last) setIndex(0) // replay from the start
      return !p
    })
  }, [index, last])

  return {
    index,
    playing,
    speed,
    setSpeed,
    toggle,
    next,
    prev,
    reset,
    seek,
    setPlaying,
    isFirst: index === 0,
    isLast: index >= last,
    animSeconds: BASE_ANIM_MS / 1000 / speed,
  }
}

export type PlayerState = ReturnType<typeof usePlayer>
