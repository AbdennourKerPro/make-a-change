import { describe, expect, it } from 'vitest'
import { goalProgress } from './progress'

describe('goalProgress', () => {
  it('computes progress when losing weight', () => {
    expect(goalProgress(90, 85, 80)).toEqual({ percent: 50, remainingKg: 5, direction: 'lose' })
  })

  it('computes progress when gaining weight', () => {
    expect(goalProgress(60, 63, 70)).toEqual({ percent: 30, remainingKg: 7, direction: 'gain' })
  })

  it('is 0% at the start', () => {
    expect(goalProgress(90, 90, 80)).toEqual({ percent: 0, remainingKg: 10, direction: 'lose' })
  })

  it('clamps to 100% once the goal is reached or passed', () => {
    expect(goalProgress(90, 80, 80)).toEqual({ percent: 100, remainingKg: 0, direction: 'lose' })
    expect(goalProgress(90, 78, 80)).toEqual({ percent: 100, remainingKg: 0, direction: 'lose' })
  })

  it('clamps to 0% when moving away from the goal', () => {
    expect(goalProgress(90, 93, 80)).toEqual({ percent: 0, remainingKg: 13, direction: 'lose' })
    expect(goalProgress(60, 58, 70)).toEqual({ percent: 0, remainingKg: 12, direction: 'gain' })
  })

  it('handles a maintain goal', () => {
    expect(goalProgress(80, 80, 80)).toEqual({ percent: 100, remainingKg: 0, direction: 'maintain' })
    expect(goalProgress(80, 81.5, 80)).toEqual({ percent: 100, remainingKg: 1.5, direction: 'maintain' })
  })

  it('rounds percent to one decimal', () => {
    expect(goalProgress(90, 87, 80).percent).toBe(30)
    expect(goalProgress(70, 71, 73).percent).toBe(33.3)
  })
})
