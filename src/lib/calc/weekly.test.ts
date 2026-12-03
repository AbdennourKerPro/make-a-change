import { describe, expect, it } from 'vitest'
import { weeklySummary } from './weekly'

// 2026-12-03 is a Thursday: current week = Nov 30 - Dec 3, previous week = Nov 23 - Nov 29.
const today = '2026-12-03'
const row = (entry_date: string, kcal_in: number, kcal_out = 0, workout_min = 0) => ({
  entry_date,
  kcal_in,
  kcal_out,
  workout_min,
})

describe('weeklySummary', () => {
  it('covers Monday to today and the previous full week', () => {
    const { current, previous } = weeklySummary({ summary: [], workouts: [], weighIns: [], today })
    expect([current.start, current.end]).toEqual(['2026-11-30', '2026-12-03'])
    expect([previous.start, previous.end]).toEqual(['2026-11-23', '2026-11-29'])
  })

  it('is empty without data', () => {
    const { current } = weeklySummary({ summary: [], workouts: [], weighIns: [], today })
    expect(current).toMatchObject({ avgKcalIn: null, workoutsCount: 0, workoutMin: 0, weightTrendChange: null })
  })

  it('averages calories over days with meals only', () => {
    const summary = [row('2026-11-30', 2000), row('2026-12-01', 1800), row('2026-12-02', 0, 300, 40)]
    expect(weeklySummary({ summary, workouts: [], weighIns: [], today }).current.avgKcalIn).toBe(1900)
  })

  it('sums workout minutes and counts workouts per week', () => {
    const summary = [row('2026-11-29', 0, 400, 60), row('2026-12-01', 0, 300, 45), row('2026-12-03', 0, 200, 30)]
    const workouts = [
      { entry_date: '2026-11-29' },
      { entry_date: '2026-12-01' },
      { entry_date: '2026-12-03' },
      { entry_date: '2026-12-03' },
    ]
    const { current, previous } = weeklySummary({ summary, workouts, weighIns: [], today })
    expect(current).toMatchObject({ workoutsCount: 3, workoutMin: 75 })
    expect(previous).toMatchObject({ workoutsCount: 1, workoutMin: 60 })
  })

  it('ignores days outside both weeks', () => {
    const { current, previous } = weeklySummary({
      summary: [row('2026-11-20', 3000), row('2026-12-04', 3000)],
      workouts: [{ entry_date: '2026-11-20' }],
      weighIns: [],
      today,
    })
    expect(current.avgKcalIn).toBeNull()
    expect(previous.avgKcalIn).toBeNull()
    expect(previous.workoutsCount).toBe(0)
  })

  it('computes the change of the weight trend over the week', () => {
    const weighIns = [
      { date: '2026-11-29', value: 81 },
      { date: '2026-12-03', value: 79 },
    ]
    // trend on Dec 3 = (81 + 79) / 2 = 80 ; baseline on Nov 29 = 81
    expect(weeklySummary({ summary: [], workouts: [], weighIns, today }).current.weightTrendChange).toBe(-1)
  })

  it('has no trend change when the week has no weigh-in or no baseline', () => {
    const noWeekWeighIn = [{ date: '2026-11-20', value: 81 }]
    expect(
      weeklySummary({ summary: [], workouts: [], weighIns: noWeekWeighIn, today }).current.weightTrendChange,
    ).toBeNull()
    const noBaseline = [{ date: '2026-12-02', value: 80 }]
    expect(
      weeklySummary({ summary: [], workouts: [], weighIns: noBaseline, today }).current.weightTrendChange,
    ).toBeNull()
  })
})
