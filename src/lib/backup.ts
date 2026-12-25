/** Everything the app remembers is in localStorage under this prefix. */
const PREFIX = 'wp:'

export type Snapshot = Record<string, string>

export function takeSnapshot(storage: Storage): Snapshot {
  const data: Snapshot = {}
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i)!
    if (key.startsWith(PREFIX)) data[key] = storage.getItem(key)!
  }
  return data
}

export const toBackup = (data: Snapshot) => JSON.stringify({ app: 'kdmv', version: 1, data }, null, 2)

const kind = (value: unknown) => (Array.isArray(value) ? 'array' : value === null ? 'null' : typeof value)
const isWheel = (w: unknown) =>
  kind(w) === 'object' && ['id', 'name', 'text'].every((k) => typeof (w as Record<string, unknown>)[k] === 'string')

/** Returns null unless the text is a backup from this app whose every value is usable. */
export function readBackup(text: string): Snapshot | null {
  try {
    const file = JSON.parse(text)
    if (file?.app !== 'kdmv' || file.version !== 1 || kind(file.data) !== 'object') return null
    for (const [key, raw] of Object.entries(file.data)) {
      if (!key.startsWith(PREFIX) || typeof raw !== 'string') return null
      const value = JSON.parse(raw)
      if (key === 'wp:saved' && !(Array.isArray(value) && value.every(isWheel))) return null
    }
    return file.data
  } catch {
    return null
  }
}

/** The backup wins, except that wheels saved only on this device are kept. */
export function mergeBackup(current: Snapshot, backup: Snapshot): Snapshot {
  const merged = { ...current }
  for (const [key, raw] of Object.entries(backup)) {
    // A value of a different type from the one in use would break the page that reads it.
    const old = current[key] === undefined ? undefined : JSON.parse(current[key])
    const next = JSON.parse(raw)
    if (old !== undefined && old !== null && next !== null && kind(old) !== kind(next)) continue
    merged[key] = raw
  }
  if (current['wp:saved'] && backup['wp:saved']) {
    type Wheel = { id: string; name: string }
    const restored: Wheel[] = JSON.parse(backup['wp:saved'])
    const extra = (JSON.parse(current['wp:saved']) as Wheel[])
      .filter((w) => !restored.some((r) => r.id === w.id || r.name === w.name))
    merged['wp:saved'] = JSON.stringify([...restored, ...extra])
  }
  return merged
}

/** Makes storage hold exactly this snapshot, leaving other sites' keys alone. */
export function writeSnapshot(storage: Storage, data: Snapshot) {
  Object.keys(takeSnapshot(storage)).forEach((key) => { if (!(key in data)) storage.removeItem(key) })
  Object.entries(data).forEach(([key, value]) => storage.setItem(key, value))
}
