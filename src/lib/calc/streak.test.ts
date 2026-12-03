import { describe, expect, it } from 'vitest'
import { bestStreak, currentStreak, streakReachedOn } from './streak'

describe('currentStreak', () => {
  it('is 0 for no dates', () => {
    expect(currentStreak([], '2026-01-10')).toBe(0)
  })

  it('counts consecutive days ending today', () => {
    expect(currentStreak(['2026-01-08', '2026-01-09', '2026-01-10'], '2026-01-10')).toBe(3)
  })

  it('stays alive when today has no entry yet but yesterday does', () => {
    expect(currentStreak(['2026-01-08', '2026-01-09'], '2026-01-10')).toBe(2)
  })

  it('is 0 when the last entry is two days ago', () => {
    expect(currentStreak(['2026-01-07', '2026-01-08'], '2026-01-10')).toBe(0)
  })

  it('stops at a gap', () => {
    expect(currentStreak(['2026-01-05', '2026-01-07', '2026-01-08', '2026-01-09'], '2026-01-09')).toBe(3)
  })

  it('ignores duplicates and works across a month change', () => {
    expect(currentStreak(['2026-01-31', '2026-01-31', '2026-02-01', '2026-02-02'], '2026-02-02')).toBe(3)
  })

  it('ignores a lone old date', () => {
    expect(currentStreak(['2025-06-01'], '2026-01-10')).toBe(0)
  })
})

describe('bestStreak', () => {
  it('is 0 for no dates', () => {
    expect(bestStreak([])).toBe(0)
  })

  it('is 1 for a single date', () => {
    expect(bestStreak(['2026-01-01'])).toBe(1)
  })

  it('finds the longest run among several', () => {
    const dates = ['2026-01-01', '2026-01-02', '2026-01-05', '2026-01-06', '2026-01-07', '2026-01-09']
    expect(bestStreak(dates)).toBe(3)
  })

  it('handles unsorted input with duplicates and month boundaries', () => {
    expect(bestStreak(['2026-02-01', '2026-01-31', '2026-01-31', '2026-01-30'])).toBe(3)
  })
})

describe('streakReachedOn', () => {
  it('returns the date the run reached the length', () => {
    expect(streakReachedOn(['2026-01-01', '2026-01-02', '2026-01-03', '2026-01-04'], 3)).toBe('2026-01-03')
  })

  it('returns undefined when never reached', () => {
    expect(streakReachedOn(['2026-01-01', '2026-01-03'], 2)).toBeUndefined()
  })

  it('finds a later run after an earlier short one', () => {
    expect(streakReachedOn(['2026-01-01', '2026-01-05', '2026-01-06', '2026-01-07'], 3)).toBe('2026-01-07')
  })

  it('returns the first date for length 1', () => {
    expect(streakReachedOn(['2026-02-01', '2026-01-15'], 1)).toBe('2026-01-15')
  })
})
