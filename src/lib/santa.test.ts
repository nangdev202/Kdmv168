import { describe, expect, it } from 'vitest'
import { decodePair, drawSanta, encodePair } from './santa'

describe('secret santa', () => {
  it('gives everyone one person to buy for, never themselves', () => {
    const names = ['Ari', 'Bea', 'Caz', 'Dot', 'Eli']
    for (let run = 0; run < 100; run++) {
      const pairs = drawSanta(names)
      expect(pairs.map(([giver]) => giver).sort()).toEqual(names)
      expect(pairs.map(([, receiver]) => receiver).sort()).toEqual(names)
      expect(pairs.every(([giver, receiver]) => giver !== receiver)).toBe(true)
    }
  })

  it('carries Khmer names through a link', () => {
    expect(decodePair(encodePair(['សុខា', 'ដារ៉ា']))).toEqual(['សុខា', 'ដារ៉ា'])
  })

  it('rejects a broken link', () => {
    expect([decodePair('nonsense!'), decodePair(encodePair(['Ari', 'Bea']).slice(0, 6))]).toEqual([null, null])
  })
})
