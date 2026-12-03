import { z } from 'zod'
import { isActivityKey } from '@/lib/calc/met'

export const workoutSchema = z.object({
  entry_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date invalide'),
  activity: z.string().refine(isActivityKey, 'Choisis une activité'),
  duration_min: z
    .number('Saisis un nombre')
    .int('Nombre entier')
    .min(1, 'Au moins 1 minute')
    .max(1440, 'Maximum 1440 minutes (24 h)'),
  calories_burned: z
    .number('Saisis un nombre')
    .int('Nombre entier')
    .min(0, 'Doit être positif')
    .max(10000, 'Valeur trop élevée'),
  notes: z.string().max(500, '500 caractères maximum').optional(),
})

export type WorkoutFormValues = z.infer<typeof workoutSchema>
