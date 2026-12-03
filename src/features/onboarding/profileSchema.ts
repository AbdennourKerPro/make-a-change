import { z } from 'zod'
import { ageFrom } from '@/lib/dates'
import type { ActivityLevel, Sex } from '@/types/database'

export const SEX_OPTIONS: { value: Sex; label: string }[] = [
  { value: 'female', label: 'Femme' },
  { value: 'male', label: 'Homme' },
]

export const ACTIVITY_LEVEL_OPTIONS: { value: ActivityLevel; label: string }[] = [
  { value: 'sedentary', label: 'Sédentaire (peu ou pas d\'exercice)' },
  { value: 'light', label: 'Légèrement actif (1 à 3 séances par semaine)' },
  { value: 'moderate', label: 'Modérément actif (3 à 5 séances par semaine)' },
  { value: 'active', label: 'Très actif (6 à 7 séances par semaine)' },
  { value: 'very_active', label: 'Extrêmement actif (sport intensif ou travail physique)' },
]

const kg = z
  .number('Saisis un nombre')
  .min(20, 'Entre 20 et 400 kg')
  .max(400, 'Entre 20 et 400 kg')

const profileShape = {
  display_name: z.string().max(60, '60 caractères maximum').optional(),
  sex: z.enum(['male', 'female'], 'Choisis une option'),
  birth_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date invalide')
    .refine((d) => {
      const age = ageFrom(d)
      return age >= 10 && age <= 110
    }, 'Date de naissance invalide'),
  height_cm: z.number('Saisis un nombre').min(100, 'Entre 100 et 250 cm').max(250, 'Entre 100 et 250 cm'),
  activity_level: z.enum(['sedentary', 'light', 'moderate', 'active', 'very_active'], 'Choisis une option'),
  goal_weight_kg: kg,
  daily_calorie_target: z
    .number('Saisis un nombre')
    .int('Nombre entier')
    .min(800, 'Entre 800 et 6000 kcal')
    .max(6000, 'Entre 800 et 6000 kcal'),
}

/** Onboarding also asks for the current weight (it becomes the starting weight and first weigh-in). */
export const onboardingSchema = z.object({ ...profileShape, weight_kg: kg })

/** Settings do not edit the weight: it is tracked through weigh-ins. */
export const settingsSchema = z.object({ ...profileShape, weight_kg: kg.optional() })

export type ProfileFormValues = z.infer<typeof settingsSchema>
