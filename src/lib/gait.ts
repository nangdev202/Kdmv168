// The reindeer's gallop. Angles are in degrees, clockwise, each measured from the segment above.

/** Eight evenly spaced poses of one stride: touch down, carry, push off, fold, swing forward, reach. */
export const POSES = {
  fore: {
    hip: [-40, -18, 4, 28, 36, 8, -28, -50],
    knee: [0, 0, 0, 10, 52, 105, 88, 20],
    hoof: [-12, -22, -6, 24, 54, 60, 22, -14],
  },
  hind: {
    hip: [-34, -12, 14, 38, 48, 28, -8, -40],
    knee: [-14, -4, 4, 10, -22, -70, -76, -42],
    hoof: [-10, -20, -2, 28, 56, 46, 12, -14],
  },
}

export type Limb = keyof typeof POSES
export type Joint = keyof (typeof POSES)['fore']

/** The angle at `phase` (0 to 1) of a stride, on a smooth curve through the poses that joins up with itself. */
export function angle(poses: number[], phase: number) {
  const at = (((phase % 1) + 1) % 1) * poses.length
  const i = Math.floor(at)
  const t = at - i
  const [a, b, c, d] = [-1, 0, 1, 2].map((step) => poses[(i + step + poses.length) % poses.length])
  // Catmull–Rom spline: it keeps its speed through each pose, so the leg never jerks.
  return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)))
}
