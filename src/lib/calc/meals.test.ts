import { describe, expect, it } from 'vitest'
import { groupMealsByType, MEAL_TYPE_ORDER, sumBy } from './meals'

describe('sumBy', () => {
  it('sums a picked value', () => {
    expect(sumBy([{ n: 1 }, { n: 2 }, { n: 3.5 }], (x) => x.n)).toBe(6.5)
  })

  it('is 0 for an empty list', () => {
    expect(sumBy([], () => 1)).toBe(0)
  })
})

describe('groupMealsByType', () => {
  it('returns every type in day order, even when empty', () => {
    const groups = groupMealsByType([])
    expect(groups.map((g) => g.type)).toEqual(MEAL_TYPE_ORDER)
    expect(groups.every((g) => g.meals.length === 0 && g.kcal === 0)).toBe(true)
  })

  it('groups and sums per type', () => {
    const meals = [
      { meal_type: 'dinner' as const, calories: 700, name: 'a' },
      { meal_type: 'breakfast' as const, calories: 300, name: 'b' },
      { meal_type: 'dinner' as const, calories: 100, name: 'c' },
    ]
    const groups = groupMealsByType(meals)
    expect(groups[0]).toMatchObject({ type: 'breakfast', kcal: 300 })
    expect(groups[1]).toMatchObject({ type: 'lunch', kcal: 0 })
    expect(groups[3].type).toBe('dinner')
    expect(groups[3].kcal).toBe(800)
    expect(groups[3].meals.map((m) => m.name)).toEqual(['a', 'c'])
  })
})
