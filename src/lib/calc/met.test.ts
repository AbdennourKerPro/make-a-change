import { describe, expect, it } from 'vitest'
import { ACTIVITIES, estimateCalories, estimateCaloriesOrNull, isActivityKey } from './met'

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

describe('isActivityKey', () => {
  it('accepts known keys only', () => {
    expect(isActivityKey('running')).toBe(true)
    expect(isActivityKey('curling')).toBe(false)
    expect(isActivityKey('toString')).toBe(false)
    expect(isActivityKey('')).toBe(false)
  })

  it('does not break the estimate for prototype-like keys', () => {
    expect(estimateCalories('toString', 60, 80)).toBe(400)
  })
})

describe('estimateCaloriesOrNull', () => {
  it('returns the estimate for valid inputs', () => {
    expect(estimateCaloriesOrNull('running', 30, 80)).toBe(392)
  })

  it('returns null for unusable inputs', () => {
    expect(estimateCaloriesOrNull('running', undefined, 80)).toBeNull()
    expect(estimateCaloriesOrNull('running', Number.NaN, 80)).toBeNull()
    expect(estimateCaloriesOrNull('running', 0, 80)).toBeNull()
    expect(estimateCaloriesOrNull('running', -5, 80)).toBeNull()
    expect(estimateCaloriesOrNull('running', 30, null)).toBeNull()
    expect(estimateCaloriesOrNull('running', 30, undefined)).toBeNull()
    expect(estimateCaloriesOrNull('running', 30, 0)).toBeNull()
  })
})
