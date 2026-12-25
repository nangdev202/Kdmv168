// The Christmas backdrop: the painted winter scene with its tree lights, and Santa's sleigh passing over.

import { useEffect, useRef, type CSSProperties } from 'react'
import { angle, POSES, type Joint, type Limb } from '../lib/gait'
import { paintLights, paintWinter } from '../lib/winter'

/** Seconds for one stride; the body and head movements in index.css use the same. */
const STRIDE = 0.7

/** A canvas context sized to the window and sharp on high-density screens. */
export function fitCanvas(canvas: HTMLCanvasElement) {
  const scale = Math.min(devicePixelRatio || 1, 2)
  canvas.width = innerWidth * scale
  canvas.height = innerHeight * scale
  const ctx = canvas.getContext('2d')
  ctx?.setTransform(scale, 0, 0, scale, 0, 0)
  return ctx
}

/** A leg hanging from (x, y), jointed at the hip, the knee and the hoof. */
function Leg({ x, y, hind, far }: { x: number; y: number; hind?: boolean; far?: boolean }) {
  const coat = far ? '#5b3a22' : '#8a5a34'
  const limb: Limb = hind ? 'hind' : 'fore'
  const joint = (name: Joint) => ({ className: `${name} ${limb}`, 'data-joint': name, 'data-limb': limb, 'data-far': far ? '' : undefined })
  return (
    <g transform={`translate(${x} ${y})`} fill={coat}>
      <g {...joint('hip')}>
        {/* Muscle at the top, tapering to a slim knee. Haunches are heavier than shoulders. */}
        <path d={hind ? 'M-9-4C-13 4-7 8-3 14Q0 17 2.800 13C3 8 11 6 9-3Z' : 'M-6.500-4C-8 4-4 8-2.800 13Q0 16 2.800 13C4 8 8 4 6-4Z'} />
        <g transform="translate(0 13)">
          <g {...joint('knee')}>
            <circle r="2.900" />
            <path d="M-2.800 0C-2.600 4-1.500 8-1.700 13H1.700C1.500 8 2.600 4 2.800 0Z" />
            <g transform="translate(0 13)">
              <g {...joint('hoof')}>
                <circle r="2.100" />
                <path d="M-1.700 0-1.400 5H1.600L1.700 0Z" />
                <path d="M-2 4H2L4.200 9Q1 10.500-2.600 9Z" fill="#22150c" />
              </g>
            </g>
          </g>
        </g>
      </g>
    </g>
  )
}

/** One galloping reindeer facing right. The leader has the glowing nose. */
function Reindeer({ x, y, beat, leader }: { x: number; y: number; beat: number; leader?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`} strokeLinecap="round" strokeLinejoin="round">
    <g className="gallop" data-beat={beat} style={{ '--beat': `${beat}s` } as CSSProperties}>
      {/* The far legs and antler are darker, which gives the body some depth. */}
      <Leg x={21} y={50} hind far />
      <Leg x={57} y={49} far />
      <g className="head">
        <path d="M67 17C66 7 58 6 56 0M63 9 56 10M60 6 61-2" fill="none" stroke="#a8875c" strokeWidth="2.6" />
      </g>
      <path d="M8 42 1 36 4 47Z" fill="#f3e4cf" />
      <path d="M6 45C10 33 30 36 44 37L58 20C62 15 68 17 68 22L64 45C62 57 52 61 40 59L20 61C10 60 3 54 6 45Z" fill="url(#hide)" />
      <path d="M58 30C66 36 64 48 56 55 54 46 55 38 58 30Z" fill="#f3e4cf" />
      <Leg x={17} y={50} hind />
      <Leg x={53} y={50} />
      <g className="head">
        <path d="M58 20C58 11 70 10 76 15L87 22C89 27 84 31 78 29L66 29C60 28 58 25 58 20Z" fill="url(#hide)" />
        <path d="M62 15 53 11 60 21Z" fill="#8a5a34" />
        <path d="M71 14C73 3 66 0 68-8M71 6 79 2 79-5M69 0 62-4" fill="none" stroke="#d9bd8c" strokeWidth="3" />
        <circle cx="74" cy="19" r="2" fill="#1c120b" />
        {leader ? (
          <>
            <circle cx="87" cy="25" r="9" fill="url(#nose)" />
            <circle cx="87" cy="25" r="3.6" fill="#ff2b3d" />
          </>
        ) : <circle cx="86.500" cy="25" r="2.8" fill="#2a1a10" />}
      </g>
      {/* Collar with a bell */}
      <path d="M57 27 66 40" stroke="#c4182f" strokeWidth="5" />
      <circle cx="65" cy="43" r="3.4" fill="#ffd34d" />
    </g>
    </g>
  )
}

/** Santa, his sack of presents and the sleigh, pulled by three reindeer. */
function Sleigh() {
  const ref = useRef<SVGSVGElement>(null)

  // Every joint follows its own smooth curve, started at that leg's place in the stride.
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const running = [...ref.current!.querySelectorAll<SVGGElement>('[data-joint]')].map((part) => {
      const limb = part.dataset.limb as Limb
      const far = part.dataset.far !== undefined
      const beat = Number(part.closest<SVGGElement>('[data-beat]')!.dataset.beat)
      // A horse's footfall: one hind leg, the other, one foreleg, the other, then all four are off the ground.
      const lag = STRIDE * (limb === 'hind' ? (far ? 0 : 0.12) : far ? 0.34 : 0.47)
      const poses = POSES[limb][part.dataset.joint as Joint]
      const frames = Array.from({ length: 33 }, (_, i) => ({ rotate: `${angle(poses, i / 32)}deg` }))
      return part.animate(frames, { duration: STRIDE * 1000, iterations: Infinity, delay: (beat + lag - STRIDE) * 1000 })
    })
    return () => running.forEach((animation) => animation.cancel())
  }, [])

  return (
    <svg ref={ref} className="sleigh" viewBox="-4 -16 470 128">
      <defs>
        <linearGradient id="hide" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b98255" />
          <stop offset="1" stopColor="#734723" />
        </linearGradient>
        <linearGradient id="red" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f0384a" />
          <stop offset="1" stopColor="#8f0f22" />
        </linearGradient>
        <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe9a0" />
          <stop offset="1" stopColor="#c98a12" />
        </linearGradient>
        <radialGradient id="nose">
          <stop offset="0" stopColor="#ff5a68" stopOpacity=".9" />
          <stop offset="1" stopColor="#ff5a68" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Reins run from Santa's hand along the team. */}
      <path d="M92 40Q140 62 196 42T290 40T386 40" fill="none" stroke="#e8b84a" strokeWidth="1.8" />

      <g className="ride">
      {/* Sack and presents */}
      <path d="M8 58C-2 34 12 22 22 20L18 12Q28 17 36 10L34 21C50 28 50 46 44 60Z" fill="#8c6239" />
      <path d="M19 20Q28 25 36 20" fill="none" stroke="#e8b84a" strokeWidth="3" />
      <path d="M4 26h15v15H4Z" fill="#1f8a5b" transform="rotate(-14 11 33)" />
      <path d="M11 26v15M4 33h15" stroke="#ffe9a0" strokeWidth="2.4" transform="rotate(-14 11 33)" />
      <path d="M36 27h13v13H36Z" fill="#2f7de1" transform="rotate(16 42 33)" />
      <path d="M42.500 27v13M36 33.500h13" stroke="#fff" strokeWidth="2" transform="rotate(16 42 33)" />

      {/* Santa: coat, arm, mitten, face, beard and hat */}
      <path d="M50 66C46 42 54 32 67 32S86 44 86 66Z" fill="url(#red)" />
      <path d="M66 46Q80 52 90 42" fill="none" stroke="#d3213a" strokeWidth="9" strokeLinecap="round" />
      <path d="M84 47 87 41" stroke="#fff" strokeWidth="9" strokeLinecap="round" />
      <circle cx="93" cy="40" r="5" fill="#1f6b46" />
      {/* The free arm, waving */}
      <g className="wave">
        <path d="M60 44Q48 42 44 28" fill="none" stroke="#d3213a" strokeWidth="9" strokeLinecap="round" />
        <path d="M45 31 44 27" stroke="#fff" strokeWidth="9" strokeLinecap="round" />
        <circle cx="43" cy="22" r="5.5" fill="#1f6b46" />
      </g>
      <circle cx="68" cy="23" r="11" fill="#f5c7a2" />
      <path d="M57 24C55 40 63 48 70 47S83 38 79 24C76 31 72 29 69 29S61 31 57 24Z" fill="#fff" />
      <path d="M62 29Q66 25 70 29Q74 25 78 29Q74 33 70 30Q66 33 62 29Z" fill="#e9eef5" />
      <circle cx="72" cy="25" r="2.6" fill="#e8806c" />
      <circle cx="69" cy="20" r="1.5" fill="#22150c" />
      <circle cx="76" cy="20" r="1.5" fill="#22150c" />
      <path d="M57 17C58-2 72-8 66 0C56-6 44 2 42 14C50 6 56 10 60 16Z" fill="url(#red)" />
      <path d="M57 17Q68 9 80 16" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
      <circle cx="42" cy="15" r="5" fill="#fff" />

      {/* The sleigh, trimmed in gold */}
      <path d="M2 50C10 62 22 61 34 60H80C96 60 100 46 98 36 108 30 116 40 108 45 116 66 100 80 78 80H30C10 80 2 68 2 50Z" fill="url(#red)" />
      <path d="M2 50C10 62 22 61 34 60H80C96 60 100 46 98 36 108 30 116 40 108 45" fill="none" stroke="url(#gold)" strokeWidth="4" strokeLinecap="round" />
      <path d="M22 70Q50 76 86 68" fill="none" stroke="#ffd96b" strokeWidth="2" strokeLinecap="round" />
      <path d="M32 80 28 92M78 80 82 92" stroke="#c98a12" strokeWidth="4" />
      <path d="M10 92H94C114 92 118 74 106 72" fill="none" stroke="url(#gold)" strokeWidth="5" strokeLinecap="round" />

      </g>

      <Reindeer x={160} y={6} beat={0} />
      <Reindeer x={262} y={-2} beat={-0.2} />
      <Reindeer x={364} y={4} beat={-0.4} leader />

      {/* Stardust trailing behind */}
      <g fill="#ffe08a">
        {[[10, 62], [14, 84], [30, 100], [52, 98], [6, 94], [24, 74], [40, 90]].map(([cx, cy], i) => (
          <path key={`${cx},${cy}`} className="stardust" style={{ animationDelay: `${-i * 0.23}s` }} d={`M${cx} ${cy - 5}l1.500 3.500 3.500 1.500-3.500 1.500-1.500 3.500-1.500-3.500-3.500-1.500 3.500-1.500Z`} />
        ))}
      </g>
    </svg>
  )
}

export default function Scenery() {
  const scene = useRef<HTMLCanvasElement>(null)
  const bulbs = useRef<HTMLCanvasElement>(null)
  const others = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    const paint = () => {
      const base = scene.current && fitCanvas(scene.current)
      const one = bulbs.current && fitCanvas(bulbs.current)
      const two = others.current && fitCanvas(others.current)
      if (!base || !one || !two) return
      const lights = paintWinter(base, innerWidth, innerHeight, document.documentElement.classList.contains('dark'))
      paintLights(one, lights.filter((_, i) => i % 2 === 0))
      paintLights(two, lights.filter((_, i) => i % 2 === 1))
    }
    const later = () => {
      clearTimeout(timer)
      timer = setTimeout(paint, 150)
    }
    paint()
    addEventListener('resize', later)
    // Repaint when light or dark mode is switched.
    const theme = new MutationObserver(later)
    theme.observe(document.documentElement, { attributeFilter: ['class'] })
    return () => {
      clearTimeout(timer)
      removeEventListener('resize', later)
      theme.disconnect()
    }
  }, [])

  return (
    <div aria-hidden className="scenery pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <canvas ref={scene} className="absolute inset-0 size-full" />
      <canvas ref={bulbs} className="bulbs absolute inset-0 size-full" />
      <canvas ref={others} className="bulbs later absolute inset-0 size-full" />
      <span className="shooting-star" />
      <Sleigh />
    </div>
  )
}
