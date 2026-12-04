import { describe, expect, it } from 'vitest'
import { macroTargets, macrosEaten } from './macros'

describe('macroTargets', () => {
  it('splits a target from body weight', () => {
    // protein 80 kg × 1.8 = 144 g (576 kcal), fat 30 % of 2300 = 690 kcal, carbs the rest
    expect(macroTargets(2300, 80)).toEqual({ protein: 144, carbs: 259, fat: 77 })
  })

  it('caps protein at 35 % of calories', () => {
    expect(macroTargets(1500, 120)?.protein).toBe(131)
  })

  it('uses a 25 % protein share without a weight', () => {
    expect(macroTargets(2000, null)).toEqual({ protein: 125, carbs: 225, fat: 67 })
  })

  it('returns null without a target', () => {
    expect(macroTargets(null, 80)).toBeNull()
    expect(macroTargets(0, 80)).toBeNull()
  })
})

describe('macrosEaten', () => {
  it('sums meals and treats missing values as 0', () => {
    expect(
      macrosEaten([
        { protein_g: 30, carbs_g: 50, fat_g: null },
        { protein_g: null, carbs_g: 20, fat_g: 12 },
      ]),
    ).toEqual({ protein: 30, carbs: 70, fat: 12 })
  })

  it('returns zeros for an empty day', () => {
    expect(macrosEaten([])).toEqual({ protein: 0, carbs: 0, fat: 0 })
  })
})
