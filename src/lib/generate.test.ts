import { describe, expect, it } from 'vitest'
import { CHARACTER_SETS, clock, password, randomNumbers } from './generate'

describe('randomNumbers', () => {
  it('stays in range and can avoid repeats', () => {
    const all = randomNumbers(5, 1, 10, true)
    expect([...all].sort()).toEqual([1, 2, 3, 4, 5])
    expect(randomNumbers(3, 3, 4, false)).toEqual([3, 3, 3, 3])
    expect(randomNumbers(1, 9, 0, false)).toEqual([])
  })
})

describe('password', () => {
  it('has the asked length and every chosen kind of character', () => {
    for (let i = 0; i < 50; i++) {
      const value = password(8, ['lower', 'upper', 'digits', 'symbols'])
      expect(value).toHaveLength(8)
      for (const set of Object.values(CHARACTER_SETS)) expect([...value].some((c) => set.includes(c))).toBe(true)
    }
    expect(password(8, [])).toBe('')
  })
})

describe('clock', () => {
  it('formats durations', () => {
    expect([clock(75_000), clock(3_661_000), clock(1_250, true), clock(-5)]).toEqual(['01:15', '1:01:01', '00:01.2', '00:00'])
  })
})
