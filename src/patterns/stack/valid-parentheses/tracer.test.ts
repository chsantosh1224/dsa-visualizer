import { describe, expect, it } from 'vitest'
import { expectValidFrames, randInt, rng } from '../../testUtils'
import { code } from './code.py'
import { trace, validateBrackets } from './tracer'

function brute(s: string) {
  let prev = ''
  while (prev !== s) {
    prev = s
    s = s.replace('()', '').replace('[]', '').replace('{}', '')
  }
  return s === '' ? 'True' : 'False'
}
const run = (s: string) => {
  const f = trace({ s })
  expectValidFrames(f, code)
  return f.at(-1)!.result
}

describe('valid parentheses', () => {
  it('solves the classic examples', () => {
    expect(run('()[]{}')).toBe('True')
    expect(run('(]')).toBe('False')
    expect(run('([{}])')).toBe('True')
    expect(run('')).toBe('True')
    expect(run('((')).toBe('False')
    expect(run(')')).toBe('False')
  })
  it('matches a reduce-pairs reference on random strings', () => {
    const rand = rng(95)
    for (let t = 0; t < 300; t++) {
      const s = Array.from({ length: randInt(rand, 0, 20) }, () => '()[]{}'[randInt(rand, 0, 5)]).join('')
      expect(run(s), s).toBe(brute(s))
    }
  })
  it('validates characters', () => {
    expect(validateBrackets('(a)')).not.toBeNull()
    expect(validateBrackets('([])')).toBeNull()
  })
})
