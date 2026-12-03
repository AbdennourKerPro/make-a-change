import { daysBetween } from '@/lib/dates'
import { streakReachedOn } from './streak'

export type Milestone = { id: string; label: string; achieved: boolean; achievedOn?: string }

export type MilestoneInput = {
  /** Dates (YYYY-MM-DD) with at least one meal, workout or weigh-in. */
  activeDates: string[]
  weighIns: { date: string; value: number }[]
  workoutsCount: number
  startKg: number | null
  goalKg: number | null
  today: string
}

const STREAKS = [3, 7, 30]
const WEIGHT_STEPS = [1, 5, 10]
const WORKOUT_COUNTS = [10, 50]

function result(id: string, label: string, achievedOn?: string, achieved = achievedOn !== undefined): Milestone {
  return achievedOn !== undefined ? { id, label, achieved, achievedOn } : { id, label, achieved }
}

/**
 * Milestones are derived from the data on every call; nothing is stored.
 * Weight milestones follow the goal direction: loss steps by default, gain steps when the
 * goal is above the starting weight.
 */
export function computeMilestones(input: MilestoneInput): Milestone[] {
  const { workoutsCount, startKg, goalKg, today } = input
  const activeDates = input.activeDates.filter((d) => d <= today)
  const weighIns = input.weighIns.filter((w) => w.date <= today).sort((a, b) => a.date.localeCompare(b.date))

  const out: Milestone[] = []

  const firstEntry = [...activeDates].sort()[0]
  out.push(result('first_entry', 'Première saisie', firstEntry))

  for (const n of STREAKS) {
    out.push(result(`streak_${n}`, `${n} jours d'affilée`, streakReachedOn(activeDates, n)))
  }

  const gaining = startKg !== null && goalKg !== null && goalKg > startKg
  const sign = gaining ? 1 : -1
  const movedKg = (value: number) => (startKg === null ? 0 : (value - startKg) * sign)

  for (const n of WEIGHT_STEPS) {
    const hit = startKg === null ? undefined : weighIns.find((w) => movedKg(w.value) >= n)
    const id = gaining ? `gain_${n}` : `lose_${n}`
    out.push(result(id, gaining ? `+${n} kg` : `−${n} kg`, hit?.date))
  }

  if (startKg !== null && goalKg !== null && goalKg !== startKg) {
    const hit = weighIns.find((w) => (gaining ? w.value >= goalKg : w.value <= goalKg))
    out.push(result('goal_reached', 'Objectif atteint', hit?.date))
  }

  for (const n of WORKOUT_COUNTS) {
    out.push(result(`workouts_${n}`, `${n} séances`, undefined, workoutsCount >= n))
  }

  return out
}

/** Most recently achieved milestone within the last `withinDays` days (today included), or null. */
export function recentMilestone(milestones: Milestone[], today: string, withinDays = 2): Milestone | null {
  const recent = milestones
    .filter((m) => m.achievedOn !== undefined)
    .filter((m) => {
      const age = daysBetween(m.achievedOn as string, today)
      return age >= 0 && age <= withinDays
    })
    .sort((a, b) => (b.achievedOn as string).localeCompare(a.achievedOn as string))
  return recent[0] ?? null
}
