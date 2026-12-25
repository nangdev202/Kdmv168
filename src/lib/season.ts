import { useSyncExternalStore } from 'react'

export type Greeting = { kind: 'before' | 'christmas' | 'newYearSoon' | 'newYear'; days: number }

/** The theme's season: 1 December to 6 January, in the visitor's own time zone. */
export const inSeason = (date = new Date()) => date.getMonth() === 11 || (date.getMonth() === 0 && date.getDate() <= 6)

export function greeting(date = new Date()): Greeting {
  const month = date.getMonth()
  const day = date.getDate()
  if (month === 0 && day <= 6) return { kind: 'newYear', days: 0 }
  if (month === 11 && day === 25) return { kind: 'christmas', days: 0 }
  if (month === 11 && day > 25) return { kind: 'newYearSoon', days: 32 - day }
  // Counted from midnight to midnight, so a clock change doesn't shift the number.
  const next = Date.UTC(date.getFullYear(), 11, 25)
  return { kind: 'before', days: Math.round((next - Date.UTC(date.getFullYear(), month, day)) / 86_400_000) }
}

const KEY = 'wp:xmas'
const listeners = new Set<() => void>()
let choice: boolean | null | undefined

/** What the visitor picked with the header button, or null to follow the calendar. */
function chosen() {
  if (choice === undefined) {
    try {
      const raw = localStorage.getItem(KEY)
      choice = raw === null ? null : raw === 'true'
    } catch {
      choice = null
    }
  }
  return choice
}

export const christmasOn = () => chosen() ?? inSeason()

export function setChristmas(on: boolean) {
  // Matching the calendar is not stored, so the theme still comes and goes by itself.
  choice = on === inSeason() ? null : on
  try {
    if (choice === null) localStorage.removeItem(KEY)
    else localStorage.setItem(KEY, String(choice))
  } catch {
    /* keep the choice for this visit only */
  }
  listeners.forEach((listener) => listener())
}

export const useChristmas = () =>
  useSyncExternalStore((listener) => {
    listeners.add(listener)
    return () => listeners.delete(listener)
  }, christmasOn)
