import { describe, expect, it } from 'vitest'
import { angle, POSES } from './gait'

const all = Object.values(POSES).flatMap((limb) => Object.values(limb))

describe('gallop', () => {
  it('passes through every pose', () => {
    for (const poses of all) poses.forEach((pose, i) => expect(angle(poses, i / poses.length)).toBeCloseTo(pose))
  })

  it('moves without jumps, including where the stride repeats', () => {
    for (const poses of all) {
      for (let i = 0; i < 200; i++) expect(Math.abs(angle(poses, (i + 1) / 200) - angle(poses, i / 200))).toBeLessThan(5)
    }
  })
})
