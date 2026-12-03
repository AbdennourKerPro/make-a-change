import { describe, expect, it } from 'vitest'
import { computeMilestones, recentMilestone, type Milestone, type MilestoneInput } from './milestones'

const base: MilestoneInput = {
  activeDates: [],
  weighIns: [],
  workoutsCount: 0,
  startKg: 90,
  goalKg: 80,
  today: '2026-03-01',
}

const byId = (input: MilestoneInput) => Object.fromEntries(computeMilestones(input).map((m) => [m.id, m]))

describe('computeMilestones', () => {
  it('has nothing achieved with no data', () => {
    const all = computeMilestones(base)
    expect(all.length).toBeGreaterThan(0)
    expect(all.every((m) => !m.achieved && m.achievedOn === undefined)).toBe(true)
  })

  it('achieves the first entry on the earliest date', () => {
    const m = byId({ ...base, activeDates: ['2026-02-10', '2026-02-03'] })
    expect(m.first_entry).toMatchObject({ achieved: true, achievedOn: '2026-02-03' })
  })

  it('achieves streak milestones with the date the run was completed', () => {
    const dates = ['2026-02-01', '2026-02-02', '2026-02-03', '2026-02-04']
    const m = byId({ ...base, activeDates: dates })
    expect(m.streak_3).toMatchObject({ achieved: true, achievedOn: '2026-02-03' })
    expect(m.streak_7.achieved).toBe(false)
    expect(m.streak_30.achieved).toBe(false)
  })

  it('keeps a streak achieved even after it is broken', () => {
    const dates = ['2026-01-01', '2026-01-02', '2026-01-03', '2026-02-20']
    expect(byId({ ...base, activeDates: dates }).streak_3.achieved).toBe(true)
  })

  it('ignores future dates', () => {
    const m = byId({ ...base, activeDates: ['2026-03-02', '2026-03-03', '2026-03-04'] })
    expect(m.first_entry.achieved).toBe(false)
    expect(m.streak_3.achieved).toBe(false)
  })

  it('achieves weight-loss steps relative to the starting weight', () => {
    const m = byId({
      ...base,
      weighIns: [
        { date: '2026-02-01', value: 89.5 },
        { date: '2026-02-10', value: 88.9 },
        { date: '2026-02-20', value: 84.8 },
      ],
    })
    expect(m.lose_1).toMatchObject({ achieved: true, achievedOn: '2026-02-10' })
    expect(m.lose_5).toMatchObject({ achieved: true, achievedOn: '2026-02-20' })
    expect(m.lose_10.achieved).toBe(false)
    expect(m.goal_reached.achieved).toBe(false)
  })

  it('achieves the goal when the weight reaches or passes it', () => {
    const m = byId({ ...base, weighIns: [{ date: '2026-02-28', value: 79.8 }] })
    expect(m.goal_reached).toMatchObject({ achieved: true, achievedOn: '2026-02-28' })
    expect(m.lose_10).toMatchObject({ achieved: true, achievedOn: '2026-02-28' })
  })

  it('uses gain milestones when the goal is above the start', () => {
    const m = byId({
      ...base,
      startKg: 60,
      goalKg: 70,
      weighIns: [{ date: '2026-02-01', value: 61.2 }],
    })
    expect(m.lose_1).toBeUndefined()
    expect(m.gain_1).toMatchObject({ achieved: true, achievedOn: '2026-02-01' })
    expect(m.gain_5.achieved).toBe(false)
    expect(m.goal_reached.achieved).toBe(false)
  })

  it('has no goal milestone for a maintain goal or a missing goal', () => {
    expect(byId({ ...base, goalKg: 90 }).goal_reached).toBeUndefined()
    expect(byId({ ...base, goalKg: null }).goal_reached).toBeUndefined()
  })

  it('does not achieve weight milestones without a starting weight', () => {
    const m = byId({ ...base, startKg: null, weighIns: [{ date: '2026-02-01', value: 50 }] })
    expect(m.lose_1.achieved).toBe(false)
    expect(m.goal_reached).toBeUndefined()
  })

  it('achieves workout-count milestones', () => {
    const m = byId({ ...base, workoutsCount: 12 })
    expect(m.workouts_10.achieved).toBe(true)
    expect(m.workouts_50.achieved).toBe(false)
  })
})

describe('recentMilestone', () => {
  const ms: Milestone[] = [
    { id: 'a', label: 'A', achieved: true, achievedOn: '2026-03-01' },
    { id: 'b', label: 'B', achieved: true, achievedOn: '2026-02-28' },
    { id: 'c', label: 'C', achieved: false },
    { id: 'd', label: 'D', achieved: true, achievedOn: '2026-01-01' },
  ]

  it('returns the latest milestone within the window', () => {
    expect(recentMilestone(ms, '2026-03-01')?.id).toBe('a')
    expect(recentMilestone(ms, '2026-03-02')?.id).toBe('a')
  })

  it('returns null when nothing is recent enough', () => {
    expect(recentMilestone(ms, '2026-03-10')).toBeNull()
  })

  it('ignores milestones dated in the future', () => {
    expect(recentMilestone(ms, '2026-02-27')).toBeNull()
  })

  it('returns null for an empty list', () => {
    expect(recentMilestone([], '2026-03-01')).toBeNull()
  })
})
