import { useCallback, useSyncExternalStore } from 'react'

const KEY = 'dsa-visualizer:completed'
const listeners = new Set<() => void>()

type StorageLike = Pick<Storage, 'getItem' | 'setItem'>

function storage(): StorageLike | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null
  } catch {
    return null // e.g. storage blocked by privacy settings
  }
}

export function readCompleted(store: StorageLike | null = storage()): string[] {
  try {
    const parsed: unknown = JSON.parse(store?.getItem(KEY) ?? '[]')
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : []
  } catch {
    return []
  }
}

export function setCompleted(id: string, done: boolean, store: StorageLike | null = storage()) {
  const current = new Set(readCompleted(store))
  if (done) current.add(id)
  else current.delete(id)
  try {
    store?.setItem(KEY, JSON.stringify([...current]))
  } catch {
    // storage full or blocked: progress just won't persist
  }
  listeners.forEach((l) => l())
}

// useSyncExternalStore needs a stable snapshot, so cache by the raw string.
let cachedRaw: string | null | undefined
let cachedList: string[] = []
function snapshot(): string[] {
  const raw = storage()?.getItem(KEY) ?? null
  if (raw !== cachedRaw) {
    cachedRaw = raw
    cachedList = readCompleted()
  }
  return cachedList
}

function subscribe(cb: () => void) {
  listeners.add(cb)
  window.addEventListener('storage', cb) // other tabs
  return () => {
    listeners.delete(cb)
    window.removeEventListener('storage', cb)
  }
}

/** Completed pattern ids, kept in localStorage. */
export function useCompleted() {
  const completed = useSyncExternalStore(subscribe, snapshot, () => [])
  const toggle = useCallback((id: string, done: boolean) => setCompleted(id, done), [])
  return { completed, setCompleted: toggle }
}
