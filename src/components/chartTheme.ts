import type { CSSProperties } from 'react'

/** Shared Recharts styling, read from the CSS tokens so charts follow the theme. */
export const axisTick = { fill: 'var(--color-muted)', fontSize: 11, fontFamily: 'var(--font-sans)' }
export const axisLine = { stroke: 'var(--color-edge)' }
export const gridStroke = 'var(--color-edge)'

export const tooltipStyle: CSSProperties = {
  background: 'var(--color-plate-raised)',
  border: '1px solid var(--color-edge-strong)',
  borderRadius: 'var(--radius)',
  boxShadow: '0 12px 24px -10px rgba(0, 0, 0, 0.9)',
  color: 'var(--color-fg)',
  fontFamily: 'var(--font-sans)',
  fontSize: 13,
}
export const tooltipLabelStyle: CSSProperties = { color: 'var(--color-muted)', marginBottom: 4 }
export const tooltipCursor = { stroke: 'var(--color-edge-strong)', fill: 'rgba(255, 255, 255, 0.03)' }
