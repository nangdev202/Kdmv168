import { useEffect, useState } from 'react'

/** useState that survives reloads. */
export function useStored<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key)
      return raw === null ? initial : (JSON.parse(raw) as T)
    } catch {
      return initial
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      /* storage full or blocked: keep working in memory */
    }
  }, [key, value])
  return [value, setValue] as const
}

export const PALETTES: Record<string, string[]> = {
  Fiesta: ['#ff6b4a', '#ffc43d', '#22b8a7', '#6c4cd1', '#ff8fb1', '#3a8dde'],
  Sorbet: ['#ffb4a2', '#ffe08a', '#b5e8c3', '#a9d6f5', '#d3bdf0', '#ffc8dd'],
  Forest: ['#1f5c46', '#8ab17d', '#e9c46a', '#d0743c', '#6b4f3a', '#3c7a89'],
  Mono: ['#2b1b4d', '#4a3a72', '#6c5b98', '#8f80b8', '#b3a8d3'],
  Christmas: ['#d62839', '#1f8a5b', '#f2b93b', '#9e1b32', '#f4f8fb', '#14503c'],
}
