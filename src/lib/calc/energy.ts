import { ageFrom } from '@/lib/dates'
import type { ActivityLevel, Sex } from '@/types/database'

const ACTIVITY_FACTORS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
}

const MIN_TARGET_KCAL: Record<Sex, number> = { female: 1200, male: 1500 }

/** Mifflin-St Jeor basal metabolic rate, kcal/day. */
export function bmr(p: { sex: Sex; weightKg: number; heightCm: number; age: number }): number {
  return 10 * p.weightKg + 6.25 * p.heightCm - 5 * p.age + (p.sex === 'male' ? 5 : -161)
}

/** Total daily energy expenditure, kcal/day (rounded). */
export function tdee(bmrKcal: number, level: ActivityLevel): number {
  return Math.round(bmrKcal * ACTIVITY_FACTORS[level])
}

/**
 * Suggested daily calorie target, rounded to the nearest 50 and never below a safe floor
 * (1200 kcal for women, 1500 kcal for men).
 * Lose: TDEE - 500. Gain: TDEE + 300. Otherwise (goal within 0.5 kg of current weight): TDEE.
 */
export function suggestedTarget(tdeeKcal: number, currentKg: number, goalKg: number, sex: Sex): number {
  const diff = goalKg - currentKg
  let target = tdeeKcal
  if (diff < -0.5) target = tdeeKcal - 500
  else if (diff > 0.5) target = tdeeKcal + 300
  const rounded = Math.round(target / 50) * 50
  return Math.max(rounded, MIN_TARGET_KCAL[sex])
}

export type EnergyPreview = { bmr: number; tdee: number; target: number }

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/
const isPositive = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n) && n > 0

/**
 * Live preview used by the profile form. Takes raw (possibly empty or invalid) form values and
 * returns null until everything needed is valid. `refDate` pins "today" for tests.
 */
export function energyPreview(input: {
  sex?: string
  birthDate?: string
  heightCm?: number
  weightKg?: number
  goalKg?: number
  level?: string
  refDate?: string
}): EnergyPreview | null {
  const { sex, birthDate, heightCm, weightKg, goalKg, level, refDate } = input
  if (sex !== 'male' && sex !== 'female') return null
  if (!level || !(level in ACTIVITY_FACTORS)) return null
  if (!birthDate || !ISO_DATE.test(birthDate)) return null
  if (!isPositive(heightCm) || !isPositive(weightKg) || !isPositive(goalKg)) return null
  const age = ageFrom(birthDate, refDate)
  if (!Number.isFinite(age) || age < 10 || age > 110) return null

  const base = bmr({ sex, weightKg, heightCm, age })
  const total = tdee(base, level as ActivityLevel)
  return { bmr: Math.round(base), tdee: total, target: suggestedTarget(total, weightKg, goalKg, sex) }
}
