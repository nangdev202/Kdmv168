import { describe, expect, it } from 'vitest'
import { dateRange, numberRange, parseEntries, pickIndex, removeEntries, slices, splitTeams, spinTarget, targetRotation, truncate, ticketPool, dedupeLines, parseNumbers, parseRow, formatRow } from './wheel'

const entries = parseEntries('a\nb *3\n\n  c  ')

describe('wheel', () => {
  it('parses weights and skips blank lines', () => {
    expect(entries).toEqual([{ label: 'a', weight: 1 }, { label: 'b', weight: 3 }, { label: 'c', weight: 1 }])
    expect(parseEntries('x *0')).toEqual([])
  })
  it('picks by weight', () => {
    expect([0, 0.19, 0.2, 0.79, 0.8, 0.999].map((r) => pickIndex(entries, r))).toEqual([0, 0, 1, 1, 2, 2])
  })
  it('lands the pointer inside the chosen slice', () => {
    for (let i = 0; i < entries.length; i++)
      for (const current of [0, 47, 3999]) {
        const next = targetRotation(current, entries, i, 5)
        const underPointer = (360 - (next % 360)) % 360
        expect(underPointer).toBeGreaterThanOrEqual(slices(entries)[i].start)
        expect(underPointer).toBeLessThanOrEqual(slices(entries)[i].end)
        expect(next - current).toBeGreaterThanOrEqual(1800)
      }
  })
  it('truncates without breaking Khmer clusters', () => {
    expect(truncate('abcdef', 4)).toBe('abc…')
    expect(truncate('abcd', 4)).toBe('abcd')
    expect(truncate('ស្រស្រស្រ', 2)).toBe('ស្រ…')
  })
  it('removes only the ticked entries', () => {
    expect(removeEntries('a\n\nb *3\nx *0\nb *3\nc', new Set([1, 3]))).toBe('a\n\nx *0\nb *3')
  })
  it('spins backwards to the same resting place', () => {
    for (const current of [0, 47, -3999]) {
      const forward = spinTarget(current, entries, 1, 5, false, 0.5)
      const back = spinTarget(current, entries, 1, 5, true, 0.5)
      expect(current - back).toBeGreaterThanOrEqual(1800)
      expect((forward - back) % 360).toBeCloseTo(0)
    }
  })
  it('keeps winners out of the pool unless repeats are allowed', () => {
    const tickets = ['a', 'b', 'a', 'c']
    expect(ticketPool(tickets, ['a'], false)).toEqual([{ label: 'b', weight: 1 }, { label: 'c', weight: 1 }])
    expect(ticketPool(tickets, ['a'], true)[0]).toEqual({ label: 'a', weight: 2 })
    expect(ticketPool(tickets, ['a', 'b', 'c'], false)).toEqual([])
  })
  it('builds ranges and teams', () => {
    expect(numberRange(1, 2, 0.5)).toEqual(['1', '1.5', '2'])
    expect(numberRange(5, 1, 1)).toEqual([])
    expect(dateRange('2026-12-24', '2026-12-28', true)).toEqual(['2026-12-24', '2026-12-25', '2026-12-28'])
    expect(splitTeams([1, 2, 3, 4, 5], 2).map((t) => t.length)).toEqual([3, 2])
  })
})

describe('rows', () => {
  it('reads and writes weight, colour and the hidden mark', () => {
    const line = 'Ice cream *2 #ff6b4a !off'
    expect(parseRow(line)).toEqual({ label: 'Ice cream', weight: 2, color: '#ff6b4a', off: true })
    expect(formatRow(parseRow(line))).toBe(line)
    expect(formatRow(parseRow('Item #1'))).toBe('Item #1')
  })
  it('keeps spaces while a name is being typed, and an unnamed row’s weight', () => {
    expect(parseRow('New ').label).toBe('New ')
    expect(parseRow(formatRow({ label: '', weight: 3 }))).toEqual({ label: '', weight: 3 })
  })
  it('leaves hidden rows off the wheel but not out of the list', () => {
    expect(parseEntries('a !off\nb #000000')).toEqual([{ label: 'b', weight: 1, color: '#000000' }])
    expect(dedupeLines('a !off\nb\nA')).toBe('a !off\nb')
  })
})

describe('parseNumbers', () => {
  it('reads separated numbers and ignores the rest', () => {
    expect([...parseNumbers('3, 07  x ;-2.50,')]).toEqual(['3', '7', '-2.5'])
  })
})

describe('dedupeLines', () => {
  it('keeps the first of each name and drops blank lines', () => {
    expect(dedupeLines('Ann *2\n\nbo\nann\nBo\nCy')).toBe('Ann *2\nbo\nCy')
  })
})
