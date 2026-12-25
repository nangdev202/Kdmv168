export interface Entry { label: string; weight: number; color?: string }

export interface Row extends Entry {
  /** Kept in the list but left off the wheel. */
  off?: boolean
}

/** A line such as `Pizza *3 #ff6b4a !off`: the label, then an optional weight, colour and hidden mark. */
export function parseRow(line: string): Row {
  const [, label, weight, color, off] = /^(.*?)(?:(?:^|\s+)\*(\d+(?:\.\d+)?))?(?:(?:^|\s+)(#[0-9a-fA-F]{6}))?(?:(?:^|\s+)(!off))?$/.exec(line)!
  return { label, weight: weight === undefined ? 1 : Number(weight), ...(color && { color }), ...(off && { off: true }) }
}

export const formatRow = ({ label, weight, color, off }: Row) =>
  [label, weight !== 1 && `*${weight}`, color, off && '!off'].filter((part) => part !== false && part !== undefined && part !== '').join(' ')

/** The entries on the wheel: one per line that has a name, isn't hidden and has some weight. */
export function parseEntries(text: string): Entry[] {
  return text.split('\n').flatMap((line) => {
    const { off, ...entry } = parseRow(line.trim())
    return entry.label && !off && entry.weight > 0 ? [entry] : []
  })
}

/** Uniform float in [0, 1) from the platform's cryptographic generator. */
export const random = () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32

const graphemes = new Intl.Segmenter()

/** Shortens a label without splitting a character, including Khmer subscript consonants. */
export function truncate(label: string, max: number) {
  const parts: string[] = []
  for (const { segment } of graphemes.segment(label)) {
    // U+17D2 (coeng) joins the next consonant to this cluster.
    if (parts.at(-1)?.endsWith('\u17d2')) parts[parts.length - 1] += segment
    else parts.push(segment)
  }
  return parts.length > max ? `${parts.slice(0, max - 1).join('')}…` : label
}

/** Deletes the lines behind the entries at these positions, leaving other lines alone. */
export function removeEntries(text: string, positions: Set<number>) {
  let position = 0
  return text.split('\n').filter((line) => !parseEntries(line).length || !positions.has(position++)).join('\n')
}

export function pickIndex(entries: Entry[], r = random()): number {
  let remaining = r * entries.reduce((sum, e) => sum + e.weight, 0)
  const index = entries.findIndex((e) => (remaining -= e.weight) < 0)
  return index === -1 ? entries.length - 1 : index
}

/** Start and end of each slice in degrees, clockwise from the top. */
export function slices(entries: Entry[]) {
  const total = entries.reduce((sum, e) => sum + e.weight, 0)
  let start = 0
  return entries.map((e) => {
    const end = start + (e.weight / total) * 360
    const slice = { start, end }
    start = end
    return slice
  })
}

/** Absolute rotation that leaves the pointer (top) inside slice `index`. */
export function targetRotation(current: number, entries: Entry[], index: number, turns: number, r = random()) {
  const { start, end } = slices(entries)[index]
  const landing = start + (end - start) * (0.1 + r * 0.8)
  const rest = (360 - landing) % 360
  const delta = (((rest - current) % 360) + 360) % 360
  return current + turns * 360 + delta
}

/** Like targetRotation, turning either way. The wheel stops in the same place. */
export function spinTarget(current: number, entries: Entry[], index: number, turns: number, counterClockwise: boolean, r = random()) {
  const forward = targetRotation(current, entries, index, turns, r)
  return counterClockwise ? forward - (2 * turns + 1) * 360 : forward
}

export function shuffle<T>(items: T[]): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/** The names still in a draw. Each line is a ticket, so a name listed twice has double the weight. */
export function ticketPool(tickets: string[], winners: string[], repeat: boolean): Entry[] {
  const counts = new Map<string, number>()
  for (const name of tickets) counts.set(name, (counts.get(name) ?? 0) + 1)
  if (!repeat) winners.forEach((name) => counts.delete(name))
  return [...counts].map(([label, weight]) => ({ label, weight }))
}

export function splitTeams<T>(items: T[], count: number): T[][] {
  const teams: T[][] = Array.from({ length: Math.min(Math.max(1, count), items.length) }, () => [])
  shuffle(items).forEach((item, i) => teams[i % teams.length].push(item))
  return teams
}

export function numberRange(from: number, to: number, step: number, limit = 200): string[] {
  if (!(step > 0) || to < from) return []
  const count = Math.min(Math.floor((to - from) / step) + 1, limit)
  return Array.from({ length: count }, (_, i) => String(+(from + i * step).toFixed(6)))
}

/** The numbers typed into an “exclude” box, separated by spaces or commas. */
export function parseNumbers(text: string): Set<string> {
  return new Set(text.split(/[\s,;]+/).filter((part) => part && !Number.isNaN(Number(part))).map((part) => String(Number(part))))
}

export function dateRange(from: string, to: string, skipWeekends: boolean, limit = 200): string[] {
  const out: string[] = []
  const end = Date.parse(to)
  for (let t = Date.parse(from); t <= end && out.length < limit; t += 86_400_000) {
    const day = new Date(t)
    if (skipWeekends && day.getUTCDay() % 6 === 0) continue
    out.push(day.toISOString().slice(0, 10))
  }
  return out
}

/** Keeps the first line for each name, ignoring capitals and any “*3” weight. */
export function dedupeLines(text: string): string {
  const seen = new Set<string>()
  return text.split('\n').filter((line) => {
    const name = parseRow(line.trim()).label.toLocaleLowerCase()
    if (!name) return false
    return !seen.has(name) && !!seen.add(name)
  }).join('\n')
}
