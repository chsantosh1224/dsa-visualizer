import { describe, expect, it } from 'vitest'
import { MAX_FRAMES, MAX_INPUT_LENGTH } from './types'

describe('engine constants', () => {
  it('match the plan caps', () => {
    expect(MAX_FRAMES).toBe(500)
    expect(MAX_INPUT_LENGTH).toBe(20)
  })
})
