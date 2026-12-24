import { random, shuffle } from './wheel'

const pick = <T,>(items: ArrayLike<T>) => items[Math.floor(random() * items.length)]

/** Whole numbers between min and max inclusive. With `unique`, none repeats. */
export function randomNumbers(min: number, max: number, count: number, unique: boolean): number[] {
  const low = Math.ceil(Math.min(min, max))
  const size = Math.floor(Math.max(min, max)) - low + 1
  if (!(size > 0) || !(count > 0)) return []
  const next = () => low + Math.floor(random() * size)
  if (!unique) return Array.from({ length: count }, next)
  const seen = new Set<number>()
  while (seen.size < Math.min(count, size)) seen.add(next())
  return [...seen]
}

// Look-alike characters (0 O 1 l I) are left out so passwords can be copied by hand.
export const CHARACTER_SETS = {
  lower: 'abcdefghijkmnopqrstuvwxyz',
  upper: 'ABCDEFGHJKLMNPQRSTUVWXYZ',
  digits: '23456789',
  symbols: '!@#$%^&*-_=+?',
}

export type CharacterSet = keyof typeof CHARACTER_SETS

/** Uses at least one character from every chosen set. */
export function password(length: number, sets: CharacterSet[]): string {
  if (!sets.length) return ''
  const chars = sets.map((set) => pick(CHARACTER_SETS[set]))
  const all = sets.map((set) => CHARACTER_SETS[set]).join('')
  while (chars.length < length) chars.push(pick(all))
  return shuffle(chars).join('')
}

/** 75 seconds reads as "01:15"; hours appear only when needed. */
export function clock(milliseconds: number, tenths = false) {
  const total = Math.max(0, milliseconds)
  const seconds = Math.floor(total / 1000)
  const two = (n: number) => String(n).padStart(2, '0')
  const hours = Math.floor(seconds / 3600)
  const text = `${hours ? `${hours}:` : ''}${two(Math.floor(seconds / 60) % 60)}:${two(seconds % 60)}`
  return tenths ? `${text}.${Math.floor((total % 1000) / 100)}` : text
}
