import { addDaysISO } from '@/lib/dates'

export type TrendPoint = { date: string; value: number; avg: number }

/**
 * Moving average over a calendar window: for each point, the mean of all points whose date
 * falls in [date - (windowDays - 1), date]. Gaps in the data are not interpolated.
 * Output is sorted by date.
 */
export function movingAverage(
  points: { date: string; value: number }[],
  windowDays = 7,
): TrendPoint[] {
  const sorted = [...points].sort((a, b) => a.date.localeCompare(b.date))
  return sorted.map((p) => {
    const start = addDaysISO(p.date, -(windowDays - 1))
    const inWindow = sorted.filter((q) => q.date >= start && q.date <= p.date)
    const sum = inWindow.reduce((acc, q) => acc + q.value, 0)
    return { date: p.date, value: p.value, avg: Math.round((sum / inWindow.length) * 100) / 100 }
  })
}
