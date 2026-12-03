// Semicolon-separated: French spreadsheet software expects it (a comma would open as one column).
const SEPARATOR = ';'

function cell(value: unknown): string {
  if (value === null || value === undefined) return ''
  let text = String(value)
  // Neutralise spreadsheet formulas in user-entered text (not in numbers, which may legitimately start with "-").
  if (typeof value === 'string' && /^[=+\-@\t\r]/.test(text)) text = `'${text}`
  return /[;"\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

/** Builds CSV text (header row first, CRLF line endings) from rows and an ordered list of columns. */
export function toCsv<T extends object>(rows: T[], columns: (keyof T & string)[]): string {
  const header = columns.map(cell).join(SEPARATOR)
  const lines = rows.map((row) => columns.map((c) => cell(row[c])).join(SEPARATOR))
  return [header, ...lines].join('\r\n') + '\r\n'
}

/** UTF-8 byte order mark so Excel reads accents correctly. */
export const CSV_BOM = '﻿'
