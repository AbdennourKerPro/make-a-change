import { describe, expect, it } from 'vitest'
import { bmr, energyPreview, suggestedTarget, tdee } from './energy'

describe('bmr', () => {
  it('computes Mifflin-St Jeor for a man', () => {
    // 10*80 + 6.25*180 - 5*30 + 5 = 1780
    expect(bmr({ sex: 'male', weightKg: 80, heightCm: 180, age: 30 })).toBe(1780)
  })

  it('computes Mifflin-St Jeor for a woman', () => {
    // 10*60 + 6.25*165 - 5*30 - 161 = 1320.25
    expect(bmr({ sex: 'female', weightKg: 60, heightCm: 165, age: 30 })).toBeCloseTo(1320.25)
  })
})

describe('tdee', () => {
  it('applies the activity factor and rounds', () => {
    expect(tdee(1780, 'sedentary')).toBe(2136)
    expect(tdee(1780, 'moderate')).toBe(2759)
    expect(tdee(1780, 'very_active')).toBe(3382)
  })

  it('handles each level', () => {
    expect(tdee(1000, 'light')).toBe(1375)
    expect(tdee(1000, 'active')).toBe(1725)
  })
})

describe('suggestedTarget', () => {
  it('subtracts 500 kcal to lose weight, rounded to 50', () => {
    expect(suggestedTarget(2136, 90, 80, 'male')).toBe(1650) // 1636 -> 1650
  })

  it('adds 300 kcal to gain weight', () => {
    expect(suggestedTarget(2136, 70, 75, 'male')).toBe(2450) // 2436 -> 2450
  })

  it('keeps TDEE when the goal is within 0.5 kg', () => {
    expect(suggestedTarget(2136, 80, 80.4, 'male')).toBe(2150)
    expect(suggestedTarget(2136, 80, 79.6, 'male')).toBe(2150)
  })

  it('never goes below the safe floor', () => {
    expect(suggestedTarget(1500, 70, 60, 'female')).toBe(1200)
    expect(suggestedTarget(1700, 90, 80, 'male')).toBe(1500)
  })
})

describe('energyPreview', () => {
  const full = {
    sex: 'male',
    birthDate: '1996-06-15',
    heightCm: 180,
    weightKg: 90,
    goalKg: 80,
    level: 'sedentary',
    refDate: '2026-06-15',
  }

  it('returns BMR, TDEE and target for complete input', () => {
    // age 30: 10*90 + 6.25*180 - 150 + 5 = 1880 ; TDEE 1880*1.2 = 2256 ; target 2256-500 = 1756 -> 1750
    expect(energyPreview(full)).toEqual({ bmr: 1880, tdee: 2256, target: 1750 })
  })

  it('returns null while a field is missing or empty', () => {
    expect(energyPreview({ ...full, sex: '' })).toBeNull()
    expect(energyPreview({ ...full, sex: undefined })).toBeNull()
    expect(energyPreview({ ...full, level: '' })).toBeNull()
    expect(energyPreview({ ...full, birthDate: '' })).toBeNull()
    expect(energyPreview({ ...full, heightCm: undefined })).toBeNull()
    expect(energyPreview({ ...full, weightKg: Number.NaN })).toBeNull()
    expect(energyPreview({ ...full, goalKg: 0 })).toBeNull()
  })

  it('returns null for an invalid or implausible birth date', () => {
    expect(energyPreview({ ...full, birthDate: '1996-13-45' })).toBeNull()
    expect(energyPreview({ ...full, birthDate: '2024-01-01' })).toBeNull() // age 2
    expect(energyPreview({ ...full, birthDate: '1800-01-01' })).toBeNull()
    expect(energyPreview({ ...full, birthDate: '15/06/1996' })).toBeNull()
  })

  it('returns null for an unknown activity level', () => {
    expect(energyPreview({ ...full, level: 'couch' })).toBeNull()
  })
})
