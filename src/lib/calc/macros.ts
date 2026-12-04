export type Macros = { protein: number; carbs: number; fat: number }

const KCAL_PER_G = { protein: 4, carbs: 4, fat: 9 } as const

/** Protein per kg of body weight while changing body composition. */
const PROTEIN_G_PER_KG = 1.8
/** Share of the calorie target given to fat. */
const FAT_SHARE = 0.3
/** Protein share used when no weight is known yet, and the cap on weight-based protein. */
const PROTEIN_SHARE = 0.25
const PROTEIN_SHARE_MAX = 0.35

/**
 * Recommended daily macros in grams for a calorie target.
 * Protein comes from body weight (1.8 g/kg, at most 35 % of calories), fat takes 30 %,
 * carbohydrates take the rest. Null without a target.
 */
export function macroTargets(targetKcal: number | null, weightKg: number | null): Macros | null {
  if (targetKcal === null || targetKcal <= 0) return null
  const proteinKcal =
    weightKg !== null && weightKg > 0
      ? Math.min(weightKg * PROTEIN_G_PER_KG * KCAL_PER_G.protein, targetKcal * PROTEIN_SHARE_MAX)
      : targetKcal * PROTEIN_SHARE
  const fatKcal = targetKcal * FAT_SHARE
  const carbsKcal = Math.max(0, targetKcal - proteinKcal - fatKcal)
  return {
    protein: Math.round(proteinKcal / KCAL_PER_G.protein),
    carbs: Math.round(carbsKcal / KCAL_PER_G.carbs),
    fat: Math.round(fatKcal / KCAL_PER_G.fat),
  }
}

/** Grams eaten per macro; meals without a value count as 0. */
export function macrosEaten(
  meals: { protein_g: number | null; carbs_g: number | null; fat_g: number | null }[],
): Macros {
  return meals.reduce(
    (total, m) => ({
      protein: total.protein + (m.protein_g ?? 0),
      carbs: total.carbs + (m.carbs_g ?? 0),
      fat: total.fat + (m.fat_g ?? 0),
    }),
    { protein: 0, carbs: 0, fat: 0 },
  )
}
