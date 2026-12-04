const integer = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 })
const oneDecimal = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 })

/** French integer with thin-space thousands: 1240 -> "1 240". */
export function formatInt(n: number): string {
  return integer.format(Math.round(n))
}

/** Weight with at most one decimal and a French comma: 81.4 -> "81,4". */
export function formatKg(n: number): string {
  return oneDecimal.format(n)
}

/** Signed weight change with a true minus sign: -3.6 -> "−3,6", 0.5 -> "+0,5", 0 -> "0". */
export function formatKgDelta(n: number): string {
  if (n === 0) return '0'
  return `${n > 0 ? '+' : '−'}${formatKg(Math.abs(n))}`
}
