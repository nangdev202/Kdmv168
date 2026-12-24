import { describe, expect, it } from 'vitest'
import { saveWheel } from './saved'

describe('saveWheel', () => {
  it('adds new wheels and replaces one with the same name', () => {
    const one = saveWheel([], ' Lunch ', 'a\nb', 1)
    const two = saveWheel(one, 'Dinner', 'c', 2)
    const three = saveWheel(two, 'Lunch', 'z', 3)
    expect(three.map((w) => [w.name, w.text])).toEqual([['Lunch', 'z'], ['Dinner', 'c']])
    expect(three[0].id).toBe(one[0].id)
  })
})
