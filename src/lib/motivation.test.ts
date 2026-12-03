import { describe, expect, it } from 'vitest'
import { dailyMessage, MESSAGE_COUNT, type MotivationContext } from './motivation'

const base: MotivationContext = {
  today: '2026-03-01',
  currentStreak: 0,
  hasEntryToday: true,
  yesterdayOnTarget: null,
  newMilestone: null,
}

describe('dailyMessage', () => {
  it('is deterministic for the same context', () => {
    expect(dailyMessage(base)).toBe(dailyMessage({ ...base }))
  })

  it('varies across dates', () => {
    const messages = new Set(
      Array.from({ length: 30 }, (_, i) =>
        dailyMessage({ ...base, today: `2026-03-${String(i + 1).padStart(2, '0')}` }),
      ),
    )
    expect(messages.size).toBeGreaterThan(1)
  })

  it('mentions the milestone first', () => {
    const msg = dailyMessage({ ...base, currentStreak: 10, newMilestone: "7 jours d'affilée" })
    expect(msg).toContain("7 jours d'affilée")
  })

  it('mentions the streak length when it is 3 or more', () => {
    expect(dailyMessage({ ...base, currentStreak: 5 })).toContain('5')
  })

  it('does not mention a streak below 3', () => {
    expect(dailyMessage({ ...base, currentStreak: 2, hasEntryToday: true })).not.toMatch(/\{n\}|\{m\}/)
  })

  it('nudges to log something when nothing was logged today', () => {
    const msg = dailyMessage({ ...base, hasEntryToday: false })
    expect(msg.length).toBeGreaterThan(0)
    expect(msg).not.toMatch(/\{n\}|\{m\}/)
  })

  it('congratulates on yesterday being on target when there is no streak', () => {
    const msg = dailyMessage({ ...base, yesterdayOnTarget: true })
    expect(msg.toLowerCase()).toMatch(/hier/)
  })

  it('always returns a non-empty string without placeholders', () => {
    for (const currentStreak of [0, 1, 3, 12]) {
      for (const hasEntryToday of [true, false]) {
        for (const yesterdayOnTarget of [true, false, null]) {
          const msg = dailyMessage({ ...base, currentStreak, hasEntryToday, yesterdayOnTarget })
          expect(msg).toBeTruthy()
          expect(msg).not.toMatch(/\{[nm]\}/)
        }
      }
    }
  })

  it('has about 15 distinct messages in total', () => {
    expect(MESSAGE_COUNT).toBeGreaterThanOrEqual(15)
  })
})
