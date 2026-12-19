import { describe, expect, it } from 'vitest'
import { readCompleted, setCompleted } from './progress'

function memoryStore() {
  const m = new Map<string, string>()
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) }
}

describe('progress', () => {
  it('adds and removes completed ids', () => {
    const s = memoryStore()
    expect(readCompleted(s)).toEqual([])
    setCompleted('two-pointers', true, s)
    setCompleted('binary-search', true, s)
    setCompleted('two-pointers', true, s)
    expect(readCompleted(s)).toEqual(['two-pointers', 'binary-search'])
    setCompleted('two-pointers', false, s)
    expect(readCompleted(s)).toEqual(['binary-search'])
  })

  it('survives corrupt data', () => {
    const s = memoryStore()
    s.setItem('dsa-visualizer:completed', '{not json')
    expect(readCompleted(s)).toEqual([])
    s.setItem('dsa-visualizer:completed', '{"a":1}')
    expect(readCompleted(s)).toEqual([])
  })
})
