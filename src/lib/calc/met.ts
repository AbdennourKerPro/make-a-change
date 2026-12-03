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

/** Estimated calories burned: MET x body weight (kg) x hours. Unknown activities use `other`. */
export function estimateCalories(activity: string, minutes: number, weightKg: number): number {
  const met = (ACTIVITIES[activity] ?? ACTIVITIES.other).met
  return Math.round((met * weightKg * minutes) / 60)
}
