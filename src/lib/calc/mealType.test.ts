import { describe, expect, it } from 'vitest'
import { defaultMealType } from './mealType'

describe('defaultMealType', () => {
  it('suggests breakfast before 11h', () => {
    expect(defaultMealType(0)).toBe('breakfast')
    expect(defaultMealType(10)).toBe('breakfast')
  })

  it('suggests lunch from 11h to 14h', () => {
    expect(defaultMealType(11)).toBe('lunch')
    expect(defaultMealType(14)).toBe('lunch')
  })

  it('suggests a snack from 15h to 17h', () => {
    expect(defaultMealType(15)).toBe('snack')
    expect(defaultMealType(17)).toBe('snack')
  })

  it('suggests dinner from 18h', () => {
    expect(defaultMealType(18)).toBe('dinner')
    expect(defaultMealType(23)).toBe('dinner')
  })
})
