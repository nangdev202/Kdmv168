export type Table = string[][]

export function parseCsv(text: string): Table {
  const rows: Table = []
  let row: string[] = []
  let cell = ''
  let quoted = false
  const input = text.replace(/^\uFEFF/, '')
  for (let i = 0; i < input.length; i++) {
    const char = input[i]
    if (quoted) {
      if (char !== '"') cell += char
      else if (input[i + 1] === '"') cell += input[++i]
      else quoted = false
    } else if (char === '"' && cell === '') quoted = true
    else if (char === ',') { row.push(cell); cell = '' }
    else if (char === '\n' || char === '\r') {
      if (char === '\r' && input[i + 1] === '\n') i++
      rows.push([...row, cell])
      row = []
      cell = ''
    } else cell += char
  }
  if (cell !== '' || row.length) rows.push([...row, cell])
  return rows
}

/** Stops spreadsheet apps from running a typed entry such as "=1+1" as a formula. */
const guard = (cell: string) => (/^[=+\-@\t\r]/.test(cell) && Number.isNaN(Number(cell)) ? `'${cell}` : cell)
const unguard = (cell: string) => cell.replace(/^'(?=[=+\-@])/, '')

export const toCsv = (rows: Table) =>
  rows.map((row) => row.map((c) => (/[",\r\n]/.test(guard(c)) ? `"${guard(c).replaceAll('"', '""')}"` : guard(c))).join(',')).join('\r\n')

/** Tab-separated text pastes straight into Google Sheets or Excel cells. */
export const toTsv = (rows: Table) => rows.map((row) => row.map((c) => guard(c.replace(/[\t\r\n]+/g, ' '))).join('\t')).join('\n')

export interface Columns { label: number; weight: number | null; header: boolean }

export function guessColumns(rows: Table): Columns {
  const first = (rows[0] ?? []).map((c) => c.trim().toLowerCase())
  // Headings such as "Student Name" or "Menu items" count too.
  const label = first.findIndex((c) => c.length <= 30 && /(^| )(entry|entries|names?|items?|labels?|options?)$|^(ឈ្មោះ|ជម្រើស)/.test(c))
  const weight = first.findIndex((c) => ['weight', 'ទម្ងន់'].includes(c))
  return { label: Math.max(label, 0), weight: weight === -1 ? null : weight, header: label !== -1 || weight !== -1 }
}

/** Turns table rows into the one-entry-per-line text the wheel uses. */
export function tableToLines(rows: Table, { label, weight, header }: Columns, limit = 1000): string[] {
  return rows.slice(header ? 1 : 0).flatMap((row) => {
    const name = unguard((row[label] ?? '').replace(/\s+/g, ' ').trim())
    if (!name) return []
    const raw = weight === null ? '' : (row[weight] ?? '').trim()
    const value = raw === '' ? 1 : Number(raw)
    if (value === 0) return []
    return [value > 0 && value !== 1 ? `${name} *${value}` : name]
  }).slice(0, limit)
}

/** Returns the CSV address for a Google Sheets link, or null if it isn't one. */
export function sheetCsvUrl(link: string): string | null {
  let url: URL
  try {
    url = new URL(link.trim())
  } catch {
    return null
  }
  if (url.protocol !== 'https:' || url.hostname !== 'docs.google.com') return null
  const match = /^\/spreadsheets\/(?:u\/\d+\/)?d\/(e\/)?([\w-]+)/.exec(url.pathname)
  if (!match) return null
  const [, published, id] = match
  const gid = /gid=(\d+)/.exec(url.search + url.hash)?.[1]
  const tab = gid ? `&gid=${gid}` : ''
  return published
    ? `https://docs.google.com/spreadsheets/d/e/${id}/pub?output=csv&single=true${tab}`
    : `https://docs.google.com/spreadsheets/d/${id}/export?format=csv${tab}`
}
