import { describe, expect, it } from 'vitest'
import { movingAverage, recentTrend, weightDeltas } from './trend'

describe('movingAverage', () => {
  it('returns an empty list for no points', () => {
    expect(movingAverage([])).toEqual([])
  })

  it('returns the value itself for a single point', () => {
    expect(movingAverage([{ date: '2026-01-10', value: 80 }])).toEqual([
      { date: '2026-01-10', value: 80, avg: 80 },
    ])
  })

  it('averages consecutive days', () => {
    const r = movingAverage([
      { date: '2026-01-01', value: 80 },
      { date: '2026-01-02', value: 81 },
      { date: '2026-01-03', value: 82 },
    ])
    expect(r.map((p) => p.avg)).toEqual([80, 80.5, 81])
  })

  it('uses a calendar window, so old points drop out after 7 days', () => {
    const r = movingAverage([
      { date: '2026-01-01', value: 90 },
      { date: '2026-01-08', value: 80 },
    ])
    // Jan 1 is 7 days before Jan 8 -> outside the 7-day window [Jan 2, Jan 8]
    expect(r[1].avg).toBe(80)
  })

  it('keeps a point exactly 6 days earlier inside the window', () => {
    const r = movingAverage([
      { date: '2026-01-02', value: 90 },
      { date: '2026-01-08', value: 80 },
    ])
    expect(r[1].avg).toBe(85)
  })

  it('does not interpolate gaps in the data', () => {
    const r = movingAverage([
      { date: '2026-01-01', value: 80 },
      { date: '2026-01-20', value: 78 },
    ])
    expect(r.map((p) => p.avg)).toEqual([80, 78])
  })

  it('sorts unsorted input and works across month boundaries', () => {
    const r = movingAverage([
      { date: '2026-02-02', value: 79 },
      { date: '2026-01-31', value: 81 },
    ])
    expect(r.map((p) => p.date)).toEqual(['2026-01-31', '2026-02-02'])
    expect(r[1].avg).toBe(80)
  })

  it('supports a custom window', () => {
    const r = movingAverage(
      [
        { date: '2026-01-01', value: 80 },
        { date: '2026-01-02', value: 82 },
        { date: '2026-01-03', value: 84 },
      ],
      2,
    )
    expect(r.map((p) => p.avg)).toEqual([80, 81, 83])
  })

  it('does not mutate its input', () => {
    const input = [
      { date: '2026-01-02', value: 80 },
      { date: '2026-01-01', value: 81 },
    ]
    movingAverage(input)
    expect(input[0].date).toBe('2026-01-02')
  })
})

describe('weightDeltas', () => {
  it('returns an empty list for no points', () => {
    expect(weightDeltas([])).toEqual([])
  })

  it('has a null delta for the first point only', () => {
    const r = weightDeltas([
      { date: '2026-01-02', value: 79.5 },
      { date: '2026-01-01', value: 80 },
      { date: '2026-01-05', value: 80.2 },
    ])
    expect(r.map((p) => p.date)).toEqual(['2026-01-01', '2026-01-02', '2026-01-05'])
    expect(r.map((p) => p.delta)).toEqual([null, -0.5, 0.7])
  })
})

describe('recentTrend', () => {
  const points = [
    { date: '2026-01-01', value: 90 },
    { date: '2026-01-10', value: 80 },
    { date: '2026-01-11', value: 82 },
  ]

  it('trims to the requested window', () => {
    expect(recentTrend(points, 3, '2026-01-11').map((p) => p.date)).toEqual(['2026-01-10', '2026-01-11'])
  })

  it('computes averages before trimming', () => {
    // On Jan 11 the 7-day window [Jan 5, Jan 11] holds Jan 10 and Jan 11 only
    expect(recentTrend(points, 3, '2026-01-11')[1].avg).toBe(81)
  })

  it('excludes points after today', () => {
    expect(recentTrend(points, 30, '2026-01-10').map((p) => p.date)).toEqual(['2026-01-01', '2026-01-10'])
  })

  it('returns an empty list when nothing is in range', () => {
    expect(recentTrend(points, 3, '2026-06-01')).toEqual([])
  })
})
