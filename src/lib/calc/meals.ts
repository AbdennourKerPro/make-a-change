import type { MealType } from '@/types/database'

/** Display order of meal types through the day. */
export const MEAL_TYPE_ORDER: MealType[] = ['breakfast', 'lunch', 'snack', 'dinner']

export function sumBy<T>(items: T[], pick: (item: T) => number): number {
  return items.reduce((total, item) => total + pick(item), 0)
}

export type MealGroup<T> = { type: MealType; meals: T[]; kcal: number }

/** Groups meals by type in day order. Every type is returned, empty ones included. */
export function groupMealsByType<T extends { meal_type: MealType; calories: number }>(meals: T[]): MealGroup<T>[] {
  return MEAL_TYPE_ORDER.map((type) => {
    const ofType = meals.filter((m) => m.meal_type === type)
    return { type, meals: ofType, kcal: sumBy(ofType, (m) => m.calories) }
  })
}
