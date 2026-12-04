import { describe, expect, it } from 'vitest'
import { formatInt, formatKg, formatKgDelta } from './format'

// Intl uses a narrow no-break space (U+202F) as the French thousands separator.
const nb = (s: string) => s.replace(/\s/g, ' ')

describe('formatInt', () => {
  it('groups thousands and rounds', () => {
    expect(nb(formatInt(1240))).toBe('1 240')
    expect(nb(formatInt(12345.6))).toBe('12 346')
    expect(formatInt(0)).toBe('0')
  })
})

describe('formatKg', () => {
  it('uses a comma and at most one decimal', () => {
    expect(formatKg(81.4)).toBe('81,4')
    expect(formatKg(81.46)).toBe('81,5')
    expect(formatKg(80)).toBe('80')
  })
})

describe('formatKgDelta', () => {
  it('signs the change with a true minus', () => {
    expect(formatKgDelta(-3.6)).toBe('−3,6')
    expect(formatKgDelta(0.5)).toBe('+0,5')
    expect(formatKgDelta(0)).toBe('0')
  })
})
