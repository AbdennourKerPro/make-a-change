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

export type WeightDelta = { date: string; value: number; delta: number | null }

/** Each weigh-in with its change versus the previous one (null for the first). Input order does not matter. */
export function weightDeltas(points: { date: string; value: number }[]): WeightDelta[] {
  const sorted = [...points].sort((a, b) => a.date.localeCompare(b.date))
  return sorted.map((p, i) => ({
    date: p.date,
    value: p.value,
    delta: i === 0 ? null : Math.round((p.value - sorted[i - 1].value) * 100) / 100,
  }))
}

/**
 * Moving average computed over ALL points, then trimmed to the last `days` days ending `today`.
 * Computing before trimming keeps the first visible averages accurate.
 */
export function recentTrend(
  points: { date: string; value: number }[],
  days: number,
  today: string,
  windowDays = 7,
): TrendPoint[] {
  const from = addDaysISO(today, -(days - 1))
  return movingAverage(points, windowDays).filter((p) => p.date >= from && p.date <= today)
}
