import { describe, expect, it } from 'vitest'
import { dailyBalance } from './balance'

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
