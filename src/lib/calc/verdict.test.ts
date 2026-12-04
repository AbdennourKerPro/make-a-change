import { describe, expect, it } from 'vitest'
import { dayVerdict } from './verdict'

const base = { kcalIn: 0, kcalOut: 0, target: 2000, workouts: 0, weighedIn: false }

describe('dayVerdict', () => {
  it('leaves every light unlit on an empty day', () => {
    expect(dayVerdict(base)).toEqual({ kcal: 'pending', workout: 'pending', weight: 'pending', valid: 0 })
  })

  it('turns the calorie light white while within target', () => {
    expect(dayVerdict({ ...base, kcalIn: 1800 }).kcal).toBe('valid')
    expect(dayVerdict({ ...base, kcalIn: 2000 }).kcal).toBe('valid')
  })

  it('counts burned calories before judging the budget', () => {
    expect(dayVerdict({ ...base, kcalIn: 2200, kcalOut: 300 }).kcal).toBe('valid')
  })

  it('turns the calorie light red once over target', () => {
    expect(dayVerdict({ ...base, kcalIn: 2001 }).kcal).toBe('invalid')
  })

  it('never turns red without a target', () => {
    expect(dayVerdict({ ...base, target: null, kcalIn: 5000 }).kcal).toBe('valid')
  })

  it('lights the workout and weigh-in once logged', () => {
    const v = dayVerdict({ ...base, kcalIn: 1500, workouts: 2, weighedIn: true })
    expect(v).toEqual({ kcal: 'valid', workout: 'valid', weight: 'valid', valid: 3 })
  })

  it('does not count a red light as valid', () => {
    expect(dayVerdict({ ...base, kcalIn: 2600, workouts: 1 }).valid).toBe(1)
  })
})
