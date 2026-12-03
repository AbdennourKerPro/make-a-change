import { z } from 'zod'

const macro = z.number('Saisis un nombre').min(0, 'Doit être positif').max(2000, 'Valeur trop élevée').optional()

export const mealSchema = z.object({
  entry_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date invalide'),
  meal_type: z.enum(['breakfast', 'lunch', 'dinner', 'snack'], 'Choisis un type de repas'),
  name: z.string().trim().min(1, 'Donne un nom au repas').max(120, '120 caractères maximum'),
  calories: z
    .number('Saisis un nombre')
    .int('Nombre entier')
    .min(0, 'Doit être positif')
    .max(10000, 'Valeur trop élevée'),
  protein_g: macro,
  carbs_g: macro,
  fat_g: macro,
  notes: z.string().max(500, '500 caractères maximum').optional(),
  /** Form-only flag: also store this meal as a favourite. */
  save_as_template: z.boolean().optional(),
})

export type MealFormValues = z.infer<typeof mealSchema>
