import { describe, expect, it } from 'vitest'
import { ACTIVITIES, estimateCalories } from './met'

describe('ACTIVITIES', () => {
  it('contains the expected keys', () => {
    expect(Object.keys(ACTIVITIES).sort()).toEqual(
      ['cycling', 'football', 'hiit', 'other', 'running', 'strength', 'swimming', 'walking', 'yoga'].sort(),
    )
  })
})

describe('estimateCalories', () => {
  it('30 min of running at 80 kg is 392 kcal', () => {
    expect(estimateCalories('running', 30, 80)).toBe(392)
  })

  it('rounds to an integer', () => {
    // 3.5 * 70 * 20 / 60 = 81.67
    expect(estimateCalories('walking', 20, 70)).toBe(82)
  })

  it('falls back to "other" for unknown activities', () => {
    expect(estimateCalories('curling', 60, 80)).toBe(estimateCalories('other', 60, 80))
    expect(estimateCalories('other', 60, 80)).toBe(400)
  })

  it('returns 0 for zero minutes', () => {
    expect(estimateCalories('running', 0, 80)).toBe(0)
  })
})
