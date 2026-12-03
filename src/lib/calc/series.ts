import { addDaysISO, daysBetween } from '@/lib/dates'
import type { DailySummary } from '@/types/database'

/** One entry per calendar day from `from` to `to` inclusive; days without data are zero. */
export function fillDailySeries(rows: DailySummary[], from: string, to: string): DailySummary[] {
  const byDate = new Map(rows.map((r) => [r.entry_date, r]))
  const count = daysBetween(from, to) + 1
  return Array.from({ length: Math.max(0, count) }, (_, i) => {
    const date = addDaysISO(from, i)
    return byDate.get(date) ?? { entry_date: date, kcal_in: 0, kcal_out: 0, workout_min: 0 }
  })
}
