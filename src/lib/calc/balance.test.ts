import { describe, expect, it } from 'vitest'
import { calorieBudget, dailyBalance, withinTarget } from './balance'

describe('dailyBalance', () => {
  it('computes net and remaining', () => {
    expect(dailyBalance(1800, 300, 2000)).toEqual({ net: 1500, remaining: 500 })
  })

  it('returns a negative remaining when over target', () => {
    expect(dailyBalance(2500, 0, 2000)).toEqual({ net: 2500, remaining: -500 })
  })

  it('returns null remaining without a target', () => {
    expect(dailyBalance(1000, 200, null)).toEqual({ net: 800, remaining: null })
  })

  it('handles an empty day', () => {
    expect(dailyBalance(0, 0, 1800)).toEqual({ net: 0, remaining: 1800 })
  })

  it('handles more burned than eaten', () => {
    expect(dailyBalance(0, 400, null)).toEqual({ net: -400, remaining: null })
  })
})

describe('calorieBudget', () => {
  it('adds burned calories to the target', () => {
    expect(calorieBudget(300, 2000)).toBe(2300)
    expect(calorieBudget(0, 1800)).toBe(1800)
  })

  it('is null without a target', () => {
    expect(calorieBudget(300, null)).toBeNull()
  })
})

describe('withinTarget', () => {
  it('is true at or under target, counting burned calories', () => {
    expect(withinTarget(2000, 0, 2000)).toBe(true)
    expect(withinTarget(2200, 300, 2000)).toBe(true)
  })

  it('is false over target', () => {
    expect(withinTarget(2001, 0, 2000)).toBe(false)
  })

  it('is null when it cannot be judged', () => {
    expect(withinTarget(1500, 0, null)).toBeNull()
    expect(withinTarget(0, 300, 2000)).toBeNull()
  })
})
