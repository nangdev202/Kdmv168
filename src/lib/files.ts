import { parseCsv, sheetCsvUrl, toCsv, type Table } from './table'

export interface NamedTable { name: string; rows: Table }

export const MAX_BYTES = 5 * 1024 * 1024

export class DataError extends Error {
  constructor(public code: 'tooBig' | 'badFile' | 'badLink' | 'noAccess' | 'empty') {
    super(code)
  }
}

const cellText = (value: unknown) =>
  value === null || value === undefined ? '' : value instanceof Date ? value.toISOString().slice(0, 10) : String(value)

export async function readFile(file: File): Promise<NamedTable[]> {
  if (file.size > MAX_BYTES) throw new DataError('tooBig')
  let tables: NamedTable[]
  if (/\.xlsx$/i.test(file.name)) {
    const { default: readXlsx } = await import('read-excel-file/browser')
    try {
      tables = (await readXlsx(file)).map(({ sheet, data }) => ({ name: sheet, rows: data.map((row) => row.map(cellText)) }))
    } catch {
      throw new DataError('badFile')
    }
  } else if (/\.(csv|tsv|txt)$/i.test(file.name)) {
    const text = await file.text()
    const rows = /\.csv$/i.test(file.name) ? parseCsv(text) : text.split(/\r?\n/).map((line) => line.split('\t'))
    tables = [{ name: file.name, rows }]
  } else throw new DataError('badFile')
  const filled = tables.filter((t) => t.rows.some((row) => row.some((c) => c.trim())))
  if (!filled.length) throw new DataError('empty')
  return filled
}

/** Works without sign-in for sheets shared as "Anyone with the link" or published to the web. */
export async function fetchSheet(link: string): Promise<NamedTable> {
  const url = sheetCsvUrl(link)
  if (!url) throw new DataError('badLink')
  let text: string
  try {
    const response = await fetch(url, { credentials: 'omit', signal: AbortSignal.timeout(20_000) })
    if (!response.ok || !response.headers.get('content-type')?.includes('text/csv')) throw new Error()
    text = await response.text()
  } catch {
    // A private sheet redirects to a sign-in page, which the browser blocks.
    throw new DataError('noAccess')
  }
  if (text.length > MAX_BYTES) throw new DataError('tooBig')
  const rows = parseCsv(text)
  if (!rows.some((row) => row.some((c) => c.trim()))) throw new DataError('empty')
  return { name: 'Google Sheets', rows }
}

export async function downloadXlsx(fileName: string, tables: NamedTable[]) {
  const { default: writeXlsx } = await import('write-excel-file/browser')
  await writeXlsx(tables.map(({ name, rows }) => ({ sheet: name, data: rows, columns: [{ width: 30 }, { width: 30 }] }))).toFile(`${fileName}.xlsx`)
}

export function downloadCsv(fileName: string, rows: Table) {
  // The byte order mark makes Excel read Khmer correctly.
  const url = URL.createObjectURL(new Blob(['\uFEFF' + toCsv(rows)], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = `${fileName}.csv`
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
