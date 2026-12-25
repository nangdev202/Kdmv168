// The reindeer's gallop, modelled on a horse's. Angles are in degrees, clockwise, each measured from the segment above.

/**
 * Eight evenly spaced poses of one leg's stride. It is on the ground for the first quarter (touch down, carry,
 * push off), then in the air: trail behind, fold up, swing forward and reach out again.
 */
export const POSES = {
  fore: {
    hip: [-30, 0, 26, 34, 12, -18, -42, -44],
    knee: [0, 0, 5, 60, 112, 100, 40, 4],
    hoof: [-15, -35, 10, 55, 65, 45, 5, -12],
  },
  hind: {
    hip: [-28, -4, 22, 40, 24, -6, -36, -40],
    knee: [-8, -6, 2, -12, -55, -72, -38, -8],
    hoof: [-18, -34, 8, 50, 60, 42, 6, -14],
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
