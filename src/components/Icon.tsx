const PATHS = {
  wheel: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6 5.6 18.4',
  yesno: 'M3 12l3 3 5-6M14 9l7 7M21 9l-7 7',
  numbers: 'M9 4 7 20M17 4l-2 16M4 9h16M3 15h16',
  letters: 'M4 19 10 5l6 14M6 15h8M19 11v8',
  dates: 'M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1ZM4 10h16M8 3v4M16 3v4',
  colors: 'M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.500 6-11 6-11Z',
  teams: 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM3 19a6 6 0 0 1 12 0M16 6a3 3 0 0 1 0 5M18 14a5 5 0 0 1 3 5',
  coin: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 8v8',
  dice: 'M6 4h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM8.5 8.5h.01M12 12h.01M15.5 15.5h.01',
  truthdare: 'M4 4h16v12H9l-5 4ZM9.5 8a2.5 2.5 0 0 1 5 0c0 1.5-2.5 1.5-2.5 3M12 13.5h.01',
  templates: 'M4 4h7v7H4ZM13 4h7v7h-7ZM4 13h7v7H4ZM13 13h7v7h-7Z',
  info: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 11v5M12 8h.01',
  order: 'M10 6h10M10 12h10M10 18h10M4 5l1.5-1v5M4 14h2.5L4 19h3',
  bookmark: 'M7 4h10v16l-5-4-5 4Z',
  bracket: 'M3 5h6v6H3M9 8h5v8H9M3 13h6v6H3M14 12h7',
  seating: 'M7 3h10M4 8h6v5H4ZM14 8h6v5h-6ZM4 16h6v5H4ZM14 16h6v5h-6Z',
  qr: 'M4 4h6v6H4ZM14 4h6v6h-6ZM4 14h6v6H4ZM14 14h2v2M20 14v6h-6v-1M17 17h.01',
  speaker: 'M4 9h4l5-4v14l-5-4H4ZM17 9a4 4 0 0 1 0 6M19.5 6.5a8 8 0 0 1 0 11',
  mute: 'M4 9h4l5-4v14l-5-4H4ZM17 9.5l5 5M22 9.5l-5 5',
  draw: 'M8 4h8v5a4 4 0 0 1-8 0ZM8 6H4v1a4 4 0 0 0 4 4M16 6h4v1a4 4 0 0 1-4 4M12 13v4M8 20h8M10 17h4v3h-4Z',
  timer: 'M12 6a8 8 0 1 0 0 16 8 8 0 0 0 0-16ZM12 10v4l3 2M9 2h6',
  score: 'M4 20V10h5v10M9.5 20V4h5v16M15 20v-7h5v7M3 20h18',
  random: 'M4 7h3l10 10h3M4 17h3l3-3M14 10l3-3h3M18 4l3 3-3 3M18 14l3 3-3 3',
  password: 'M6 10h12v10H6ZM8 10V7a4 4 0 0 1 8 0v3M12 14v2',
  globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.500 17.5 19 19M19 5l-1.500 1.5M6.5 17.5 5 19',
  moon: 'M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10Z',
  menu: 'M4 7h16M4 12h16M4 17h16',
  close: 'M6 6l12 12M18 6 6 18',
  plus: 'M12 5v14M5 12h14',
  panelHide: 'M4 5h16v14H4ZM15 5v14M8 9l3 3-3 3',
  panelShow: 'M4 5h16v14H4ZM15 5v14M11 9l-3 3 3 3',
  settings: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 4v6M8 14v6',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM16 16l4 4',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',
  copy: 'M9 9h11v11H9ZM5 15H4V4h11v1',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12ZM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z',
  expand: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
  image: 'M4 5h16v14H4ZM4 16l5-5 5 5 2-2 4 4M15 9h.01',
  link: 'M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1',
  code: 'M8 7l-5 5 5 5M16 7l5 5-5 5',
  book: 'M12 6c-2-2-5-2-8-1v13c3-1 6-1 8 1 2-2 5-2 8-1V5c-3-1-6-1-8 1ZM12 6v13',
  question: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM9.5 9.5a2.5 2.5 0 0 1 5 0c0 1.700-2.500 2-2.5 3.500M12 16.500h.01',
  shield: 'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6Z',
  tree: 'M12 3 7 10h3l-5 7h14l-5-7h3ZM12 17v4',
  chevron: 'M7 10l5 5 5-5',
  check: 'M5 13l4 4 10-10',
}

export type IconName = keyof typeof PATHS

export default function Icon({ name, className = 'size-5' }: { name: IconName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={PATHS[name]} />
    </svg>
  )
}
