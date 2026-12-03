import { addDaysISO, startOfWeekISO } from '@/lib/dates'
import type { DailySummary } from '@/types/database'
import { movingAverage } from './trend'

export type WeekStats = {
  /** First and last day covered (the current week ends today). */
  start: string
  end: string
  /** Mean calories eaten per day, over days with at least one meal. Null when no meal was logged. */
  avgKcalIn: number | null
  workoutsCount: number
  workoutMin: number
  /** Change of the 7-day weight average over the week. Null when it cannot be computed. */
  weightTrendChange: number | null
}

export type WeeklySummaryInput = {
  summary: DailySummary[]
  workouts: { entry_date: string }[]
  weighIns: { date: string; value: number }[]
  today: string
}

const inRange = (date: string, start: string, end: string) => date >= start && date <= end

function weekStats(
  input: WeeklySummaryInput,
  start: string,
  end: string,
  trend: { date: string; avg: number }[],
): WeekStats {
  const days = input.summary.filter((r) => inRange(r.entry_date, start, end))
  const eatingDays = days.filter((r) => r.kcal_in > 0)
  const avgKcalIn =
    eatingDays.length === 0 ? null : Math.round(eatingDays.reduce((t, r) => t + r.kcal_in, 0) / eatingDays.length)

  const lastAvgOnOrBefore = (date: string) => trend.filter((p) => p.date <= date).at(-1)?.avg
  const endAvg = lastAvgOnOrBefore(end)
  const baseline = lastAvgOnOrBefore(addDaysISO(start, -1))
  // Only count the week if at least one weigh-in falls inside it.
  const hasWeighIn = trend.some((p) => inRange(p.date, start, end))
  const weightTrendChange =
    hasWeighIn && endAvg !== undefined && baseline !== undefined ? Math.round((endAvg - baseline) * 100) / 100 : null

  return {
    start,
    end,
    avgKcalIn,
    workoutsCount: input.workouts.filter((w) => inRange(w.entry_date, start, end)).length,
    workoutMin: days.reduce((t, r) => t + r.workout_min, 0),
    weightTrendChange,
  }
}

/** Current week (Monday to today) versus the previous full week (Monday to Sunday). */
export function weeklySummary(input: WeeklySummaryInput): { current: WeekStats; previous: WeekStats } {
  const currentStart = startOfWeekISO(input.today)
  const previousStart = addDaysISO(currentStart, -7)
  const trend = movingAverage(input.weighIns)
  return {
    current: weekStats(input, currentStart, input.today, trend),
    previous: weekStats(input, previousStart, addDaysISO(currentStart, -1), trend),
  }
}
