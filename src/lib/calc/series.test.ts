import { describe, expect, it } from 'vitest'
import { fillDailySeries } from './series'

describe('fillDailySeries', () => {
  it('returns one entry per day, filling gaps with zeros', () => {
    const r = fillDailySeries(
      [{ entry_date: '2026-01-02', kcal_in: 500, kcal_out: 100, workout_min: 20 }],
      '2026-01-01',
      '2026-01-03',
    )
    expect(r.map((d) => d.entry_date)).toEqual(['2026-01-01', '2026-01-02', '2026-01-03'])
    expect(r.map((d) => d.kcal_in)).toEqual([0, 500, 0])
    expect(r[2]).toEqual({ entry_date: '2026-01-03', kcal_in: 0, kcal_out: 0, workout_min: 0 })
  })

  it('handles a single day', () => {
    expect(fillDailySeries([], '2026-01-01', '2026-01-01')).toHaveLength(1)
  })

  it('crosses a month boundary', () => {
    expect(fillDailySeries([], '2026-01-30', '2026-02-02').map((d) => d.entry_date)).toEqual([
      '2026-01-30',
      '2026-01-31',
      '2026-02-01',
      '2026-02-02',
    ])
  })

  it('returns nothing when the range is reversed', () => {
    expect(fillDailySeries([], '2026-01-05', '2026-01-01')).toEqual([])
  })

  it('ignores rows outside the range', () => {
    const r = fillDailySeries(
      [{ entry_date: '2025-12-31', kcal_in: 900, kcal_out: 0, workout_min: 0 }],
      '2026-01-01',
      '2026-01-02',
    )
    expect(r.every((d) => d.kcal_in === 0)).toBe(true)
  })
})
