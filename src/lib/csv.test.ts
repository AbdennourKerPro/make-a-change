import { describe, expect, it } from 'vitest'
import { CSV_BOM, toCsv } from './csv'

describe('toCsv', () => {
  it('writes a header and rows with CRLF endings', () => {
    expect(toCsv([{ a: 1, b: 'x' }], ['a', 'b'])).toBe('a;b\r\n1;x\r\n')
  })

  it('returns only the header for no rows', () => {
    expect(toCsv([], ['a', 'b'] as never[])).toBe('a;b\r\n')
  })

  it('keeps accents untouched', () => {
    expect(toCsv([{ name: 'Crème brûlée' }], ['name'])).toContain('Crème brûlée')
  })

  it('quotes fields containing separators, quotes or line breaks', () => {
    const csv = toCsv([{ n: 'a;b', m: 'say "hi"', k: 'line1\nline2' }], ['n', 'm', 'k'])
    expect(csv).toBe('n;m;k\r\n"a;b";"say ""hi""";"line1\nline2"\r\n')
  })

  it('renders null and undefined as empty cells', () => {
    expect(toCsv([{ a: null, b: undefined, c: 0 }], ['a', 'b', 'c'])).toBe('a;b;c\r\n;;0\r\n')
  })

  it('neutralises formulas in text but not in numbers', () => {
    const csv = toCsv([{ t: '=SUM(A1)', u: '@cmd', n: -5 }], ['t', 'u', 'n'])
    expect(csv).toBe("t;u;n\r\n'=SUM(A1);'@cmd;-5\r\n")
  })

  it('selects and orders the requested columns only', () => {
    expect(toCsv([{ a: 1, b: 2, c: 3 }], ['c', 'a'])).toBe('c;a\r\n3;1\r\n')
  })
})

describe('CSV_BOM', () => {
  it('is the UTF-8 byte order mark', () => {
    expect(CSV_BOM).toBe('﻿')
  })
})
