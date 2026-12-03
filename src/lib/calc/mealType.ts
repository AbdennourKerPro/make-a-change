import type { MealType } from '@/types/database'

/** Meal type suggested for a given hour of the day (0-23): <11h breakfast, <15h lunch, <18h snack, else dinner. */
export function defaultMealType(hour: number): MealType {
  if (hour < 11) return 'breakfast'
  if (hour < 15) return 'lunch'
  if (hour < 18) return 'snack'
  return 'dinner'
}
