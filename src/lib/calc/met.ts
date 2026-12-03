export const ACTIVITIES: Record<string, { label: string; met: number }> = {
  walking: { label: 'Marche', met: 3.5 },
  running: { label: 'Course à pied', met: 9.8 },
  cycling: { label: 'Vélo', met: 7.5 },
  swimming: { label: 'Natation', met: 7 },
  strength: { label: 'Musculation', met: 5 },
  hiit: { label: 'HIIT', met: 8 },
  yoga: { label: 'Yoga', met: 2.5 },
  football: { label: 'Football', met: 7 },
  other: { label: 'Autre', met: 5 },
}

/** Whether `key` is a known activity key (own keys only, so "toString" is not one). */
export function isActivityKey(key: string): boolean {
  return Object.hasOwn(ACTIVITIES, key)
}

/** Estimated calories burned: MET x body weight (kg) x hours. Unknown activities use `other`. */
export function estimateCalories(activity: string, minutes: number, weightKg: number): number {
  const met = (isActivityKey(activity) ? ACTIVITIES[activity] : ACTIVITIES.other).met
  return Math.round((met * weightKg * minutes) / 60)
}

/**
 * Like `estimateCalories`, but returns null while the inputs are not usable
 * (empty or invalid duration, unknown weight). Meant for live form estimates.
 */
export function estimateCaloriesOrNull(
  activity: string,
  minutes: number | undefined,
  weightKg: number | null | undefined,
): number | null {
  const valid = (n: number | null | undefined): n is number => typeof n === 'number' && Number.isFinite(n) && n > 0
  if (!valid(minutes) || !valid(weightKg)) return null
  return estimateCalories(activity, minutes, weightKg)
}
