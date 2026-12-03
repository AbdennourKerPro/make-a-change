import { MEAL_TYPE_ORDER } from '@/lib/calc/meals'
import type { MealType } from '@/types/database'

export const MEAL_TYPES = MEAL_TYPE_ORDER

export const MEAL_TYPE_LABELS: Record<MealType, string> = {
  breakfast: 'Petit-déjeuner',
  lunch: 'Déjeuner',
  snack: 'Collation',
  dinner: 'Dîner',
}

export function isMealType(value: string | null): value is MealType {
  return value !== null && (MEAL_TYPES as string[]).includes(value)
}
