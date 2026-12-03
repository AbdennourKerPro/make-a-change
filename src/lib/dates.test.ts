import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  addDaysISO,
  ageFrom,
  daysBetween,
  formatFr,
  isValidISODate,
  parseISODate,
  startOfWeekISO,
  toISODate,
  today,
} from './dates'

describe('dates', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('toISODate uses the local calendar day, not UTC', () => {
    // 23:30 local on Dec 31 must stay Dec 31 whatever the timezone.
    expect(toISODate(new Date(2026, 11, 31, 23, 30))).toBe('2026-12-31')
    expect(toISODate(new Date(2026, 0, 1, 0, 5))).toBe('2026-01-01')
  })

  it('today returns the local date', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 5, 15, 23, 59))
    expect(today()).toBe('2026-06-15')
  })

  it('parseISODate parses as local midnight', () => {
    const d = parseISODate('2026-03-08')
    expect([d.getFullYear(), d.getMonth(), d.getDate(), d.getHours()]).toEqual([2026, 2, 8, 0])
  })

  it('addDaysISO crosses month, year and leap-day boundaries', () => {
    expect(addDaysISO('2026-01-31', 1)).toBe('2026-02-01')
    expect(addDaysISO('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDaysISO('2028-02-28', 1)).toBe('2028-02-29')
    expect(addDaysISO('2026-03-01', -1)).toBe('2026-02-28')
  })

  it('addDaysISO is stable across daylight-saving changes', () => {
    expect(addDaysISO('2026-03-28', 1)).toBe('2026-03-29')
    expect(addDaysISO('2026-03-29', 1)).toBe('2026-03-30')
    expect(addDaysISO('2026-10-24', 2)).toBe('2026-10-26')
  })

  it('daysBetween counts calendar days', () => {
    expect(daysBetween('2026-01-01', '2026-01-01')).toBe(0)
    expect(daysBetween('2026-01-01', '2026-01-08')).toBe(7)
    expect(daysBetween('2026-01-08', '2026-01-01')).toBe(-7)
    expect(daysBetween('2026-10-24', '2026-10-26')).toBe(2)
  })

  it('formatFr formats in French', () => {
    expect(formatFr('2026-12-03', 'd MMMM yyyy')).toBe('3 décembre 2026')
    expect(formatFr('2026-12-03', 'EEEE')).toBe('jeudi')
  })

  it('ageFrom accounts for the birthday not yet reached', () => {
    expect(ageFrom('1990-06-15', '2026-06-14')).toBe(35)
    expect(ageFrom('1990-06-15', '2026-06-15')).toBe(36)
  })

  it('ageFrom defaults to today', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 5, 15, 12))
    expect(ageFrom('2000-06-15')).toBe(26)
  })

  it('isValidISODate accepts real dates only', () => {
    expect(isValidISODate('2026-12-03')).toBe(true)
    expect(isValidISODate('2028-02-29')).toBe(true)
    expect(isValidISODate('2026-02-30')).toBe(false)
    expect(isValidISODate('2026-13-01')).toBe(false)
    expect(isValidISODate('2026-1-1')).toBe(false)
    expect(isValidISODate('')).toBe(false)
    expect(isValidISODate('abc')).toBe(false)
  })

  it('startOfWeekISO returns the Monday', () => {
    expect(startOfWeekISO('2026-12-03')).toBe('2026-11-30') // Thursday
    expect(startOfWeekISO('2026-11-30')).toBe('2026-11-30') // Monday itself
    expect(startOfWeekISO('2026-12-06')).toBe('2026-11-30') // Sunday
    expect(startOfWeekISO('2027-01-01')).toBe('2026-12-28') // across a year change
  })
})
