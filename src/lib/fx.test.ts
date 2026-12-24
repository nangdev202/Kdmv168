import { describe, expect, it } from 'vitest'
import { normalize } from './fx'

describe('normalize', () => {
  it('fills in defaults and rejects bad values', () => {
    expect(normalize(null, false)).toMatchObject({ on: false, volume: 70, tick: 'beep', win: 'fanfare' })
    expect(normalize({ volume: 500, tick: 'nope', win: 'drum' })).toMatchObject({ on: true, volume: 100, tick: 'beep', win: 'drum' })
  })
})
