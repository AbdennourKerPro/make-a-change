import { addDays, differenceInCalendarDays, differenceInYears, format, isValid, parseISO, startOfWeek } from 'date-fns'
import { fr } from 'date-fns/locale'

const ISO_DATE = 'yyyy-MM-dd'

/** Local calendar date as `YYYY-MM-DD` (never goes through UTC). */
export function toISODate(d: Date): string {
  return format(d, ISO_DATE)
}

export function today(): string {
  return toISODate(new Date())
}

/** Parses `YYYY-MM-DD` as local midnight. */
export function parseISODate(s: string): Date {
  return parseISO(s)
}

export function addDaysISO(s: string, n: number): string {
  return toISODate(addDays(parseISODate(s), n))
}

/** Number of calendar days from `a` to `b` (positive when `b` is later). */
export function daysBetween(a: string, b: string): number {
  return differenceInCalendarDays(parseISODate(b), parseISODate(a))
}

export function formatFr(s: string, pattern: string): string {
  return format(parseISODate(s), pattern, { locale: fr })
}

export function ageFrom(birthDate: string, ref: string = today()): number {
  return differenceInYears(parseISODate(ref), parseISODate(birthDate))
}

/** True for a real calendar date written `YYYY-MM-DD` (rejects "2026-02-30" and malformed input). */
export function isValidISODate(s: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false
  const d = parseISODate(s)
  return isValid(d) && toISODate(d) === s
}

/** Monday of the week containing the given date. */
export function startOfWeekISO(s: string): string {
  return toISODate(startOfWeek(parseISODate(s), { weekStartsOn: 1 }))
}
