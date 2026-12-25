import { shuffle } from './wheel'

export type Pair = [giver: string, receiver: string]

/** Each person gives to the next in a shuffled circle, so nobody draws themselves and everyone gets one present. */
export function drawSanta(names: string[]): Pair[] {
  const circle = shuffle(names)
  return circle.map((name, i): Pair => [name, circle[(i + 1) % circle.length]])
}

/** Hides a pair from a casual glance at a link. It is not encryption. */
export function encodePair(pair: Pair) {
  const bytes = new TextEncoder().encode(JSON.stringify(pair))
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

/** The pair in a private link, or null if the link was cut off or altered. */
export function decodePair(text: string): Pair | null {
  try {
    const bytes = Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))
    const value: unknown = JSON.parse(new TextDecoder().decode(bytes))
    return Array.isArray(value) && value.length === 2 && value.every((v) => typeof v === 'string' && v) ? (value as Pair) : null
  } catch {
    return null
  }
}
