import { addDaysISO } from '@/lib/dates'

function uniqueSorted(dates: string[]): string[] {
  return [...new Set(dates)].sort()
}

/**
 * Consecutive days with at least one entry, ending today. The streak stays alive while today
 * has no entry yet but yesterday does (the user still has the day to log).
 */
export function currentStreak(activeDates: string[], today: string): number {
  const set = new Set(activeDates)
  let day = set.has(today) ? today : addDaysISO(today, -1)
  let count = 0
  while (set.has(day)) {
    count++
    day = addDaysISO(day, -1)
  }
  return count
}

/** Longest run of consecutive days with at least one entry. */
export function bestStreak(activeDates: string[]): number {
  const dates = uniqueSorted(activeDates)
  let best = 0
  let run = 0
  let prev: string | null = null
  for (const d of dates) {
    run = prev !== null && addDaysISO(prev, 1) === d ? run + 1 : 1
    best = Math.max(best, run)
    prev = d
  }
  return best
}

/**
 * Date on which a run of `length` consecutive days was first completed, or undefined if
 * no such run exists.
 */
export function streakReachedOn(activeDates: string[], length: number): string | undefined {
  const dates = uniqueSorted(activeDates)
  let run = 0
  let prev: string | null = null
  for (const d of dates) {
    run = prev !== null && addDaysISO(prev, 1) === d ? run + 1 : 1
    if (run >= length) return d
    prev = d
  }
  return undefined
}
