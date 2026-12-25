import type { Messages } from './i18n/en'

export const TOOLS: { path: string; key: keyof Messages['tools'] }[] = [
  { path: '/', key: 'wheel' },
  { path: '/yes-no', key: 'yesno' },
  { path: '/truth-or-dare', key: 'truthdare' },
  { path: '/numbers', key: 'numbers' },
  { path: '/letters', key: 'letters' },
  { path: '/dates', key: 'dates' },
  { path: '/colors', key: 'colors' },
  { path: '/teams', key: 'teams' },
  { path: '/coin', key: 'coin' },
  { path: '/dice', key: 'dice' },
  { path: '/order', key: 'order' },
  { path: '/draw', key: 'draw' },
  { path: '/timer', key: 'timer' },
  { path: '/bracket', key: 'bracket' },
  { path: '/seating', key: 'seating' },
  { path: '/score', key: 'score' },
  { path: '/random', key: 'random' },
  { path: '/password', key: 'password' },
  { path: '/qr', key: 'qr' },
]
