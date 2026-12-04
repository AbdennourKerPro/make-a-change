import { Bar, CartesianGrid, ComposedChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatFr } from '@/lib/dates'
import { formatInt } from '@/lib/format'
import type { DailySummary } from '@/types/database'
import { axisLine, axisTick, gridStroke, tooltipCursor, tooltipLabelStyle, tooltipStyle } from './chartTheme'

type CalorieChartProps = {
  /** One entry per day (use fillDailySeries to include empty days). */
  data: DailySummary[]
  targetKcal?: number | null
  height?: number
}

const LABELS: Record<string, string> = { kcal_in: 'Mangées', kcal_out: 'Dépensées' }

/** Calories eaten (yellow) vs burned (amber) per day, with the daily target as a dashed line. */
export function CalorieChart({ data, targetKcal, height = 220 }: CalorieChartProps) {
  if (data.every((d) => d.kcal_in === 0 && d.kcal_out === 0)) {
    return <p className="lead">Pas encore de repas ni de séance sur cette période.</p>
  }

  return (
    <div role="img" aria-label="Calories mangées et dépensées par jour">
      <ResponsiveContainer width="100%" height={height}>
        <ComposedChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }} barGap={1}>
          <CartesianGrid stroke={gridStroke} strokeDasharray="2 4" vertical={false} />
          <XAxis
            dataKey="entry_date"
            tickFormatter={(d: string) => formatFr(d, 'd MMM')}
            minTickGap={28}
            tick={axisTick}
            axisLine={axisLine}
            tickLine={false}
          />
          <YAxis
            tickFormatter={(v: number) => formatInt(v)}
            width={44}
            tick={axisTick}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={tooltipStyle}
            labelStyle={tooltipLabelStyle}
            cursor={tooltipCursor}
            labelFormatter={(d) => formatFr(String(d), 'EEEE d MMMM')}
            formatter={(value, name) => [`${formatInt(Number(value))} kcal`, LABELS[String(name)] ?? String(name)]}
          />
          {targetKcal != null && (
            <ReferenceLine
              y={targetKcal}
              stroke="var(--color-reference)"
              strokeDasharray="6 4"
              ifOverflow="extendDomain"
            />
          )}
          <Bar dataKey="kcal_in" fill="var(--color-series-in)" radius={[2, 2, 0, 0]} isAnimationActive={false} />
          <Bar dataKey="kcal_out" fill="var(--color-series-out)" radius={[2, 2, 0, 0]} isAnimationActive={false} />
        </ComposedChart>
      </ResponsiveContainer>
      <p className="legend" aria-hidden="true">
        <span className="swatch" style={{ background: 'var(--color-series-in)' }} />
        Mangées
        <span className="swatch" style={{ background: 'var(--color-series-out)' }} />
        Dépensées
        {targetKcal != null && (
          <>
            <span className="swatch swatch-line" />
            Cible {formatInt(targetKcal)}
          </>
        )}
      </p>
    </div>
  )
}
