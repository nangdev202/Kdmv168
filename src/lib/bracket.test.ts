import { describe, expect, it } from 'vitest'
import { makeSlots, playBracket } from './bracket'

describe('bracket', () => {
  it('gives byes without ever pairing two of them', () => {
    for (let n = 2; n <= 17; n++) {
      const slots = makeSlots(Array.from({ length: n }, (_, i) => `p${i}`))
      expect(slots.length).toBe(2 ** Math.ceil(Math.log2(n)))
      expect(slots.filter(Boolean).length).toBe(n)
      for (let i = 0; i < slots.length; i += 2) expect(slots[i]).not.toBeNull()
    }
    expect(makeSlots(['solo'])).toEqual([])
  })
  it('advances winners and forgets picks that no longer apply', () => {
    const slots = ['a', null, 'b', 'c']
    expect(playBracket(slots, { '0-1': 'c', '1-0': 'c' })[1][0]).toEqual({ players: ['a', 'c'], winner: 'c' })
    expect(playBracket(slots, { '0-1': 'b', '1-0': 'c' })[1][0]).toEqual({ players: ['a', 'b'], winner: undefined })
  })
})
