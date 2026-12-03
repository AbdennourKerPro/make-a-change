import type { MealType } from '@/types/database'

/** Display order of meal types through the day. */
export const MEAL_TYPES: MealType[] = ['breakfast', 'lunch', 'snack', 'dinner']

export const MEAL_TYPE_LABELS: Record<MealType, string> = {
  breakfast: 'Petit-déjeuner',
  lunch: 'Déjeuner',
  snack: 'Collation',
  dinner: 'Dîner',
}

export function isMealType(value: string | null): value is MealType {
  return value !== null && (MEAL_TYPES as string[]).includes(value)
}
