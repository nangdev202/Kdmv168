import { describe, expect, it } from 'vitest'
import { mergeBackup, readBackup, toBackup } from './backup'

const wheel = (id: string, name: string) => ({ id, name, text: 'a' })

describe('backup', () => {
  it('reads its own files and rejects others', () => {
    const data = { 'wp:seconds': '4', 'wp:saved': JSON.stringify([wheel('1', 'A')]) }
    expect(readBackup(toBackup(data))).toEqual(data)
    for (const bad of ['nope', '{}', toBackup({ other: '1' }), toBackup({ 'wp:saved': '{}' }), toBackup({ 'wp:x': '{' })])
      expect(readBackup(bad)).toBeNull()
  })
  it('keeps local-only wheels and ignores values of the wrong type', () => {
    const current = { 'wp:seconds': '5', 'wp:saved': JSON.stringify([wheel('1', 'A'), wheel('2', 'B')]) }
    const merged = mergeBackup(current, { 'wp:seconds': '"x"', 'wp:saved': JSON.stringify([wheel('9', 'A')]) })
    expect(merged['wp:seconds']).toBe('5')
    expect(JSON.parse(merged['wp:saved']).map((w: { id: string }) => w.id)).toEqual(['9', '2'])
  })
})
