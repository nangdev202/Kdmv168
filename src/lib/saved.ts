export interface SavedWheel { id: string; name: string; text: string; updated: number }

export const SAVED_KEY = 'wp:saved'

export function readSaved(): SavedWheel[] {
  try {
    return JSON.parse(localStorage.getItem(SAVED_KEY) ?? '[]')
  } catch {
    return []
  }
}

export const writeSaved = (list: SavedWheel[]) => localStorage.setItem(SAVED_KEY, JSON.stringify(list))

export const findByName = (list: SavedWheel[], name: string) => list.find((w) => w.name === name.trim())

/** Adds a wheel to the front, replacing one with the same name. */
export function saveWheel(list: SavedWheel[], name: string, text: string, now = Date.now()): SavedWheel[] {
  const id = findByName(list, name)?.id ?? `${now.toString(36)}-${Math.random().toString(36).slice(2, 7)}`
  return [{ id, name: name.trim(), text, updated: now }, ...list.filter((w) => w.id !== id)]
}
