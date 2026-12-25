import { describe, expect, it } from 'vitest'
import { greeting, inSeason } from './season'

const on = (month: number, day: number) => new Date(2026, month - 1, day, 12)

describe('season', () => {
  it('runs from 1 December to 6 January', () => {
    expect([on(11, 30), on(12, 1), on(1, 6), on(1, 7)].map((d) => inSeason(d))).toEqual([false, true, true, false])
  })

  it('counts down to Christmas, then to New Year', () => {
    expect(greeting(on(12, 1))).toEqual({ kind: 'before', days: 24 })
    expect(greeting(on(12, 25))).toEqual({ kind: 'christmas', days: 0 })
    expect(greeting(on(12, 26))).toEqual({ kind: 'newYearSoon', days: 6 })
    expect(greeting(on(12, 31))).toEqual({ kind: 'newYearSoon', days: 1 })
    expect(greeting(on(1, 1))).toEqual({ kind: 'newYear', days: 0 })
  })
})
