import { useSyncExternalStore } from 'react'
import { christmasOn } from './season'

export const TICKS = ['beep', 'click', 'wood'] as const
export const WINS = ['fanfare', 'chime', 'drum', 'applause', 'whistle', 'horn'] as const
export const CELEBRATIONS = ['confetti', 'stars', 'balloons', 'none'] as const

export interface FxSettings {
  on: boolean
  volume: number
  tick: (typeof TICKS)[number]
  win: (typeof WINS)[number]
  celebration: (typeof CELEBRATIONS)[number]
  vibrate: boolean
}

const KEY = 'wp:fx'
const DEFAULTS: FxSettings = { on: true, volume: 70, tick: 'beep', win: 'fanfare', celebration: 'confetti', vibrate: true }

/** Accepts anything found in storage and returns usable settings. */
export function normalize(value: unknown, on = true): FxSettings {
  const v = (value ?? {}) as Partial<FxSettings>
  const one = <T,>(list: readonly T[], item: unknown, fallback: T) => (list.includes(item as T) ? (item as T) : fallback)
  return {
    on: typeof v.on === 'boolean' ? v.on : on,
    volume: typeof v.volume === 'number' ? Math.min(100, Math.max(0, v.volume)) : DEFAULTS.volume,
    tick: one(TICKS, v.tick, DEFAULTS.tick),
    win: one(WINS, v.win, DEFAULTS.win),
    celebration: one(CELEBRATIONS, v.celebration, DEFAULTS.celebration),
    vibrate: typeof v.vibrate === 'boolean' ? v.vibrate : DEFAULTS.vibrate,
  }
}

function load(): FxSettings {
  try {
    // "wp:sound" is where the old on/off switch was kept.
    return normalize(JSON.parse(localStorage.getItem(KEY) ?? 'null'), localStorage.getItem('wp:sound') !== 'false')
  } catch {
    return DEFAULTS
  }
}

let settings: FxSettings | undefined
const listeners = new Set<() => void>()
const current = () => (settings ??= load())

export function setFx(patch: Partial<FxSettings>) {
  settings = { ...current(), ...patch }
  try {
    localStorage.setItem(KEY, JSON.stringify(settings))
  } catch {
    /* keep the choice for this visit only */
  }
  listeners.forEach((listener) => listener())
}

export const useFx = () =>
  useSyncExternalStore((listener) => {
    listeners.add(listener)
    return () => listeners.delete(listener)
  }, current)

let audio: AudioContext | undefined
let noiseBuffer: AudioBuffer | undefined

/** The shared output, or null when sound is off or unavailable. */
function output() {
  const { on, volume } = current()
  if (!on || volume === 0 || typeof AudioContext === 'undefined') return null
  audio ??= new AudioContext()
  if (audio.state === 'suspended') void audio.resume()
  return audio
}

/** Gain that starts loud and fades out, scaled by the chosen volume. */
function envelope(context: AudioContext, level: number, at: number, duration: number) {
  const gain = context.createGain()
  gain.gain.setValueAtTime((level * current().volume) / 100, at)
  gain.gain.exponentialRampToValueAtTime(0.0001, at + duration)
  gain.connect(context.destination)
  return gain
}

function tone(frequency: number, duration: number, { delay = 0, type = 'triangle' as OscillatorType, level = 0.2, to = frequency } = {}) {
  const context = output()
  if (!context) return
  const at = context.currentTime + delay
  const osc = context.createOscillator()
  osc.type = type
  osc.frequency.setValueAtTime(frequency, at)
  osc.frequency.exponentialRampToValueAtTime(to, at + duration)
  osc.connect(envelope(context, level, at, duration))
  osc.start(at)
  osc.stop(at + duration)
}

/** A burst of filtered noise: clicks, swishes, drums and claps. */
function noise(duration: number, options: { delay?: number; frequency?: number; to?: number; level?: number; q?: number } = {}) {
  const { delay = 0, frequency = 2000, level = 0.2, q = 1 } = options
  const to = options.to ?? frequency
  const context = output()
  if (!context) return
  if (!noiseBuffer) {
    noiseBuffer = context.createBuffer(1, context.sampleRate, context.sampleRate)
    const data = noiseBuffer.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  }
  const at = context.currentTime + delay
  const source = context.createBufferSource()
  source.buffer = noiseBuffer
  const filter = context.createBiquadFilter()
  filter.type = 'bandpass'
  filter.Q.value = q
  filter.frequency.setValueAtTime(frequency, at)
  filter.frequency.exponentialRampToValueAtTime(to, at + duration)
  source.connect(filter).connect(envelope(context, level, at, duration))
  source.start(at, Math.random() * 0.5, duration)
}

const many = (count: number, play: (i: number) => void) => Array.from({ length: count }, (_, i) => play(i))

/** Sleigh bells: quick shakes of high, slightly clashing notes. */
const sleighBells = () => many(6, (i) => [2637, 3322, 4186].forEach((f) => tone(f, 0.12, { delay: 0.35 + i * 0.13, type: 'sine', level: 0.05 })))

/** One pair of hands: two quick slaps and a short tail. */
function clap(delay: number, level: number) {
  const frequency = 900 + Math.random() * 1400
  noise(0.012, { delay, frequency, level, q: 0.9 })
  noise(0.07, { delay: delay + 0.011, frequency, level: level * 0.8, q: 0.9 })
}

/** A crowd clapping: it swells quickly, then thins out. */
const applause = () => many(170, (i) => {
  const at = (i / 170) ** 1.3 * 2.6 + Math.random() * 0.08
  clap(at, 0.45 * Math.min(1, 0.35 + at * 2) * (1 - at / 3.4))
})

/** A rising then falling finger whistle. */
function whistle(delay: number) {
  tone(1400, 0.22, { delay, type: 'sine', to: 2700, level: 0.12 })
  tone(2700, 0.35, { delay: delay + 0.22, type: 'sine', to: 1700, level: 0.12 })
}

const TICK_SOUNDS: Record<FxSettings['tick'], () => void> = {
  beep: () => tone(520, 0.03),
  click: () => noise(0.025, { frequency: 3500, level: 0.5 }),
  wood: () => tone(900, 0.05, { type: 'sine', to: 300, level: 0.35 }),
}

const WIN_SOUNDS: Record<FxSettings['win'], () => void> = {
  fanfare: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.25, { delay: i * 0.09 })),
  chime: () => [1319, 1760, 2637].forEach((f, i) => tone(f, 0.9, { delay: i * 0.15, type: 'sine', level: 0.15 })),
  drum: () => {
    many(14, (i) => noise(0.06, { delay: i * 0.045, frequency: 220, level: 0.15 + i * 0.02 }))
    noise(0.9, { delay: 0.66, frequency: 6000, level: 0.35, q: 0.4 })
    tone(120, 0.4, { delay: 0.66, type: 'sine', to: 45, level: 0.5 })
  },
  applause,
  whistle: () => {
    applause()
    ;[0.1, 0.9].forEach(whistle)
  },
  // A party horn: two short toots and a long one, each a pair of slightly clashing notes.
  horn: () => [[0, 0.14], [0.2, 0.14], [0.4, 0.7]].forEach(([delay, length]) =>
    [392, 497].forEach((f) => tone(f, length, { delay, type: 'sawtooth', level: 0.12 }))),
}

export const sfx = {
  tick: () => TICK_SOUNDS[current().tick](),
  win: () => {
    WIN_SOUNDS[current().win]()
    if (christmasOn()) sleighBells()
  },
  /** Applause over the win sound, unless the win sound already claps. */
  cheer: () => {
    if (!['applause', 'whistle'].includes(current().win)) applause()
  },
  whoosh: () => noise(0.45, { frequency: 300, to: 2500, level: 0.25 }),
  pop: () => tone(600, 0.12, { type: 'sine', to: 120, level: 0.3 }),
  coin: () => {
    many(7, (i) => tone(2100 + (i % 2) * 400, 0.05, { delay: i * 0.07, level: 0.08 }))
    tone(1760, 0.5, { delay: 0.55, type: 'sine' })
  },
  dice: () => many(9, (i) => noise(0.035, { delay: i * 0.055 + Math.random() * 0.02, frequency: 1200 + Math.random() * 1500, level: 0.4, q: 3 })),
  shuffle: () => many(4, (i) => noise(0.12, { delay: i * 0.09, frequency: 1500, to: 4000, level: 0.2 })),
}

export function vibrate(pattern: number | number[]) {
  if (current().vibrate) navigator.vibrate?.(pattern)
}
