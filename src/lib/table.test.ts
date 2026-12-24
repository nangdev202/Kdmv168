import { describe, expect, it } from 'vitest'
import { guessColumns, parseCsv, sheetCsvUrl, tableToLines, toCsv } from './table'

describe('csv', () => {
  it('reads quotes, commas, line breaks and a byte order mark', () => {
    expect(parseCsv('\uFEFFa,"b,c","d ""e""",\r\n"f\ng",h\n')).toEqual([['a', 'b,c', 'd "e"', ''], ['f\ng', 'h']])
  })
  it('round-trips and neutralises formulas', () => {
    const rows = [['=1+1', 'a,b', '-5']]
    expect(toCsv(rows)).toBe("'=1+1,\"a,b\",-5")
    expect(tableToLines(parseCsv(toCsv(rows)), { label: 0, weight: null, header: false })).toEqual(['=1+1'])
  })
})

describe('tableToLines', () => {
  const rows = [['Weight', 'Name'], ['3', 'Pizza'], ['', 'Rice'], ['0', 'Skip'], ['2', ' ']]
  it('finds the columns from the header and applies weights', () => {
    const columns = guessColumns(rows)
    expect(columns).toEqual({ label: 1, weight: 0, header: true })
    expect(tableToLines(rows, columns)).toEqual(['Pizza *3', 'Rice'])
  })
  it('recognises longer headings', () => {
    expect(guessColumns([['Student Name', 'Gender']]).header).toBe(true)
    expect(guessColumns([['Nickname']]).header).toBe(false)
  })
  it('treats an unknown first row as data', () => {
    expect(guessColumns([['សុខា'], ['ដារា']])).toEqual({ label: 0, weight: null, header: false })
  })
})

describe('sheetCsvUrl', () => {
  const base = 'https://docs.google.com/spreadsheets'
  it('handles share and published links', () => {
    expect(sheetCsvUrl(`${base}/d/abc-1_2/edit#gid=42`)).toBe(`${base}/d/abc-1_2/export?format=csv&gid=42`)
    expect(sheetCsvUrl(`${base}/d/e/2PACX-x/pubhtml`)).toBe(`${base}/d/e/2PACX-x/pub?output=csv&single=true`)
  })
  it('rejects other addresses', () => {
    for (const link of ['', 'hello', 'https://example.com/spreadsheets/d/abc', 'http://docs.google.com/spreadsheets/d/abc'])
      expect(sheetCsvUrl(link)).toBeNull()
  })
})
