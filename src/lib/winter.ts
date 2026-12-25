// Paints the winter scene on a canvas. Everything is generated, so there are no image files to load.

type Ctx = CanvasRenderingContext2D
type Rand = () => number

/** A seeded generator, so the scene looks the same after every redraw. */
function seeded(seed: number): Rand {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32
  }
}

function disc(ctx: Ctx, x: number, y: number, r: number, fill: string | CanvasGradient) {
  ctx.fillStyle = fill
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fill()
}

/** A round glow that fades to nothing at its edge. */
function glow(ctx: Ctx, x: number, y: number, r: number, rgb: string, strength: number) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, `rgba(${rgb},${strength})`)
  g.addColorStop(1, `rgba(${rgb},0)`)
  disc(ctx, x, y, r, g)
}

function sky(ctx: Ctx, w: number, h: number, night: boolean, rand: Rand) {
  const g = ctx.createLinearGradient(0, 0, 0, h)
  const stops = night ? ['#030a17', '#0b1c33', '#1d3a55'] : ['#8fb4d6', '#c3d9ec', '#eef4f9']
  stops.forEach((color, i) => g.addColorStop(i / 2, color))
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)

  if (night) {
    for (let i = 0; i < (w * h) / 2600; i++) {
      const bright = rand() ** 3
      disc(ctx, rand() * w, rand() * h * 0.75, 0.3 + bright * 1.2, `rgba(230,240,255,${0.25 + bright * 0.75})`)
    }
  } else {
    // Thin, soft cloud.
    for (let i = 0; i < 90; i++) glow(ctx, rand() * w, rand() * h * 0.5, 40 + rand() * 120, '255,255,255', 0.16)
  }

  const x = w * 0.86
  const y = Math.max(170, h * 0.22)
  const r = Math.min(46, w * 0.05)
  glow(ctx, x, y, r * 6, night ? '170,200,255' : '255,244,214', night ? 0.22 : 0.8)
  if (!night) return
  const face = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r)
  face.addColorStop(0, '#fffdf4')
  face.addColorStop(1, '#cdd6e2')
  disc(ctx, x, y, r, face)
  ctx.save()
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.clip()
  // The grey seas and small craters.
  for (let i = 0; i < 26; i++) glow(ctx, x + (rand() - 0.6) * r * 1.5, y + (rand() - 0.5) * r * 1.7, r * (0.08 + rand() * 0.3), '110,125,150', 0.28)
  ctx.restore()
}

/** A line of far-off firs, faded by the winter air. */
function forest(ctx: Ctx, w: number, base: number, size: number, color: string, rand: Rand) {
  ctx.fillStyle = color
  for (let x = -20; x < w + 20; x += size * (0.12 + rand() * 0.22)) {
    const height = size * (0.45 + rand() * 0.75)
    const foot = base + Math.sin(x / 170) * size * 0.18
    ctx.beginPath()
    ctx.moveTo(x, foot - height)
    for (let i = 1; i <= 6; i++) {
      ctx.lineTo(x + (height * i) / 24 + height * 0.04, foot - height + (height * i) / 6)
      ctx.lineTo(x + (height * i) / 34, foot - height + (height * i) / 6 - height * 0.03)
    }
    for (let i = 6; i >= 1; i--) {
      ctx.lineTo(x - (height * i) / 34, foot - height + (height * i) / 6 - height * 0.03)
      ctx.lineTo(x - (height * i) / 24 - height * 0.04, foot - height + (height * i) / 6)
    }
    ctx.fill()
    ctx.fillRect(x - size, foot - 1, size * 2, size * 0.5)
  }
}

/** A rolling drift, lit along its crest and shaded towards the bottom. */
function drift(ctx: Ctx, w: number, h: number, top: number, wave: number, night: boolean, rand: Rand) {
  const crest = (x: number) => top + Math.sin((x / w) * Math.PI * 2.3 + wave) * h * 0.025 + Math.sin((x / w) * Math.PI * 5.1 + wave * 2) * h * 0.008
  const g = ctx.createLinearGradient(0, top - h * 0.04, 0, h)
  g.addColorStop(0, night ? '#a9c0da' : '#ffffff')
  g.addColorStop(0.35, night ? '#5f7b9c' : '#e3eef8')
  g.addColorStop(1, night ? '#2b405c' : '#c3d6ea')
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.moveTo(0, h)
  for (let x = 0; x <= w + 8; x += 8) ctx.lineTo(x, crest(x))
  ctx.lineTo(w, h)
  ctx.fill()
  // Crystals catching the light.
  for (let i = 0; i < w / 6; i++) {
    const x = rand() * w
    disc(ctx, x, crest(x) + 3 + rand() * (h - top), rand() * 1.1, `rgba(255,255,255,${rand() * (night ? 0.7 : 1)})`)
  }
}

export interface Light { x: number; y: number; r: number; rgb: string }

const BULBS = ['255,196,86', '255,88,78', '90,190,255', '255,226,160']

/** One spruce standing at (x, foot): a trunk, drooping boughs of needles, then the snow lying on them. */
function spruce(ctx: Ctx, x: number, foot: number, height: number, night: boolean, rand: Rand, lights?: Light[]) {
  // Its shadow on the snow.
  ctx.save()
  ctx.translate(x, foot)
  ctx.scale(1, 0.16)
  glow(ctx, 0, 0, height * 0.42, '10,25,50', 0.5)
  ctx.restore()

  const trunk = ctx.createLinearGradient(x - height * 0.03, 0, x + height * 0.03, 0)
  trunk.addColorStop(0, '#1d120b')
  trunk.addColorStop(0.7, '#5a3d29')
  trunk.addColorStop(1, '#2a1b11')
  ctx.fillStyle = trunk
  ctx.beginPath()
  ctx.moveTo(x - height * 0.032, foot)
  ctx.lineTo(x - height * 0.004, foot - height * 0.92)
  ctx.lineTo(x + height * 0.004, foot - height * 0.92)
  ctx.lineTo(x + height * 0.032, foot)
  ctx.fill()

  const tiers = 24
  ctx.lineCap = 'round'
  for (let tier = 0; tier < tiers; tier++) {
    const t = tier / tiers
    const y = foot - height * (0.1 + t * 0.86)
    const reach = height * (0.03 + 0.36 * (1 - t) ** 0.9)
    // Outer boughs first, then shorter ones pointing towards the viewer.
    for (const spread of [-1, 1, -0.6, 0.6, -0.2, 0.25]) {
      const length = reach * (0.8 + rand() * 0.35)
      const endX = x + spread * length
      const endY = y + length * (0.28 + rand() * 0.16) + (1 - Math.abs(spread)) * height * 0.02
      const midX = x + spread * length * 0.5
      const midY = y - length * 0.02
      const at = (s: number) => [
        (1 - s) ** 2 * x + 2 * (1 - s) * s * midX + s * s * endX,
        (1 - s) ** 2 * y + 2 * (1 - s) * s * midY + s * s * endY,
      ]
      const needle = Math.max(3, height * 0.028)
      const count = Math.max(10, Math.round(length / 2.2))
      for (let i = 0; i < count * 4; i++) {
        const s = rand()
        const [px, py] = at(s)
        const shade = rand()
        const facing = 1 - Math.abs(spread) * 0.3
        ctx.strokeStyle = `hsl(${148 + rand() * 24} ${24 + shade * 20}% ${(night ? 6 : 11) + shade * (night ? 15 : 20) * facing}%)`
        ctx.lineWidth = Math.max(0.7, height * 0.0032)
        ctx.beginPath()
        ctx.moveTo(px, py)
        ctx.lineTo(px + (spread * 0.5 + (rand() - 0.5)) * needle * (1.1 - s * 0.5), py + (rand() * 1.1 - 0.25) * needle * (1.1 - s * 0.4))
        ctx.stroke()
      }
      // Snow settles in clumps along the top of the bough, with a blue shadow underneath.
      for (let i = 0; i < count * 0.45; i++) {
        const s = 0.25 + rand() * 0.75
        const [px, py] = at(s)
        const size = height * 0.007 * (0.4 + rand()) * (1.2 - s * 0.3)
        const lift = height * 0.006 + rand() * height * 0.004
        disc(ctx, px, py - lift + size * 0.6, size, night ? 'rgba(105,135,175,.75)' : 'rgba(160,188,218,.85)')
        disc(ctx, px, py - lift, size * 0.9, night ? `rgba(196,214,238,${0.7 + rand() * 0.3})` : `rgba(255,255,255,${0.8 + rand() * 0.2})`)
      }
      if (lights && Math.abs(spread) > 0.5 && tier % 2 === 0 && rand() < 0.75) {
        const [px, py] = at(0.55 + rand() * 0.4)
        lights.push({ x: px, y: py + needle * 0.4, r: Math.max(1.6, height * 0.007), rgb: BULBS[Math.floor(rand() * BULBS.length)] })
      }
    }
  }
}

/** A ball of packed snow lit from the upper right. */
function snowball(ctx: Ctx, x: number, y: number, r: number, night: boolean, rand: Rand) {
  const g = ctx.createRadialGradient(x + r * 0.35, y - r * 0.4, r * 0.05, x, y, r * 1.05)
  g.addColorStop(0, night ? '#e8f1fc' : '#ffffff')
  g.addColorStop(0.55, night ? '#a8bfda' : '#eaf2fa')
  g.addColorStop(1, night ? '#4e6787' : '#a9c1da')
  disc(ctx, x, y, r, g)
  for (let i = 0; i < r * 9; i++) {
    const angle = rand() * Math.PI * 2
    const d = Math.sqrt(rand()) * r
    disc(ctx, x + Math.cos(angle) * d, y + Math.sin(angle) * d, rand() * r * 0.03, rand() < 0.5 ? 'rgba(255,255,255,.55)' : 'rgba(90,120,160,.22)')
  }
}

function snowman(ctx: Ctx, x: number, foot: number, size: number, night: boolean, rand: Rand) {
  ctx.save()
  ctx.translate(x, foot)
  ctx.scale(size / 170, size / 170)
  ctx.save()
  ctx.scale(1, 0.2)
  glow(ctx, -6, 0, 60, '10,25,50', 0.55)
  ctx.restore()

  ctx.strokeStyle = '#3b2618'
  ctx.lineCap = 'round'
  for (const [width, ...p] of [[4, -22, -72, -58, -96], [2.5, -45, -88, -52, -106], [2, -49, -90, -66, -92], [4, 22, -72, 58, -90], [2.5, 45, -83, 48, -103], [2, 49, -85, 66, -82]]) {
    ctx.lineWidth = width
    ctx.beginPath()
    ctx.moveTo(p[0], p[1])
    ctx.lineTo(p[2], p[3])
    ctx.stroke()
  }

  snowball(ctx, 0, -32, 36, night, rand)
  snowball(ctx, 0, -80, 27, night, rand)
  snowball(ctx, 0, -119, 20, night, rand)

  // A knitted scarf: a wrap with a hanging end, striped with stitches.
  ctx.fillStyle = '#a3172b'
  ctx.beginPath()
  ctx.moveTo(-19, -106)
  ctx.quadraticCurveTo(0, -95, 19, -106)
  ctx.lineTo(20, -97)
  ctx.quadraticCurveTo(0, -84, -20, -97)
  ctx.fill()
  ctx.beginPath()
  ctx.moveTo(6, -94)
  ctx.lineTo(19, -97)
  ctx.lineTo(27, -60)
  ctx.lineTo(13, -57)
  ctx.fill()
  ctx.strokeStyle = 'rgba(255,255,255,.18)'
  ctx.lineWidth = 1
  for (let i = -18; i < 20; i += 3.5) {
    ctx.beginPath()
    ctx.moveTo(i, -101 + Math.abs(i) * -0.2)
    ctx.lineTo(i + 1.5, -92 + Math.abs(i) * -0.2)
    ctx.stroke()
  }

  const hat = ctx.createLinearGradient(-17, 0, 17, 0)
  hat.addColorStop(0, '#05070a')
  hat.addColorStop(0.7, '#3a414c')
  hat.addColorStop(1, '#10141a')
  ctx.fillStyle = hat
  ctx.fillRect(-15, -161, 30, 28)
  ctx.beginPath()
  ctx.ellipse(0, -134, 25, 4.5, -0.04, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#a3172b'
  ctx.fillRect(-15, -143, 30, 6)

  const carrot = ctx.createLinearGradient(0, -120, 0, -108)
  carrot.addColorStop(0, '#ffab4a')
  carrot.addColorStop(1, '#c65a10')
  ctx.fillStyle = carrot
  ctx.beginPath()
  ctx.moveTo(-1, -119)
  ctx.quadraticCurveTo(14, -117, 27, -111)
  ctx.quadraticCurveTo(12, -110, -1, -110)
  ctx.fill()

  for (const [cx, cy, r] of [[-7, -124, 2.6], [7, -124, 2.6], [-7, -106, 1.6], [-2, -104, 1.6], [4, -105, 1.6], [0, -79, 3], [1, -66, 3], [0, -40, 3.5]]) {
    disc(ctx, cx, cy, r, '#14171c')
    disc(ctx, cx + r * 0.3, cy - r * 0.35, r * 0.3, 'rgba(255,255,255,.5)')
  }
  ctx.restore()
}

/** Paints the whole scene and returns where the tree lights hang. */
export function paintWinter(ctx: Ctx, w: number, h: number, night: boolean): Light[] {
  const rand = seeded(1225)
  const narrow = w < 640
  // The tallest tree, limited so it doesn't crowd a narrow screen.
  const tall = Math.min(h * (narrow ? 0.3 : 0.52), w * 0.5)
  const lights: Light[] = []

  sky(ctx, w, h, night, rand)
  forest(ctx, w, h - tall * 0.34, tall * 0.3, night ? '#1a3049' : '#a6bfd6', rand)
  forest(ctx, w, h - tall * 0.24, tall * 0.36, night ? '#0f2234' : '#7e9cb6', rand)
  drift(ctx, w, h, h - tall * 0.24, 1.2, night, rand)
  spruce(ctx, w * 0.015 + tall * 0.42, h - tall * 0.17, tall * 0.56, night, rand)
  spruce(ctx, w * 0.985 - tall * 0.45, h - tall * 0.18, tall * 0.62, night, rand)
  drift(ctx, w, h, h - tall * 0.1, 3.6, night, rand)
  spruce(ctx, tall * 0.17, h - tall * 0.05, tall, night, rand, lights)
  spruce(ctx, w - tall * 0.18, h - tall * 0.04, tall * 0.92, night, rand, lights)
  snowman(ctx, tall * 0.34, h - 6, tall * 0.32, night, rand)
  return lights
}

export function paintLights(ctx: Ctx, lights: Light[]) {
  for (const { x, y, r, rgb } of lights) {
    glow(ctx, x, y, r * 6, rgb, 0.45)
    disc(ctx, x, y, r, `rgb(${rgb})`)
    disc(ctx, x - r * 0.25, y - r * 0.3, r * 0.4, 'rgba(255,255,255,.9)')
  }
}
