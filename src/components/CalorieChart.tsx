import { Bar, CartesianGrid, ComposedChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatFr } from '@/lib/dates'
import type { DailySummary } from '@/types/database'

type CalorieChartProps = {
  /** One entry per day (use fillDailySeries to include empty days). */
  data: DailySummary[]
  targetKcal?: number | null
  height?: number
}

const LABELS: Record<string, string> = { kcal_in: 'Mangées', kcal_out: 'Dépensées' }

/** Calories eaten vs burned per day, with the daily target as a horizontal line. */
export function CalorieChart({ data, targetKcal, height = 220 }: CalorieChartProps) {
  if (data.every((d) => d.kcal_in === 0 && d.kcal_out === 0)) {
    return <p>Pas encore de repas ni de séance sur cette période.</p>
  }

  return (
    <div role="img" aria-label="Calories mangées et dépensées par jour">
      <ResponsiveContainer width="100%" height={height}>
        <ComposedChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
          <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" />
          <XAxis dataKey="entry_date" tickFormatter={(d: string) => formatFr(d, 'd MMM')} minTickGap={24} />
          <YAxis unit=" kcal" width={72} />
          <Tooltip
            labelFormatter={(d) => formatFr(String(d), 'd MMMM yyyy')}
            formatter={(value, name) => [`${value} kcal`, LABELS[String(name)] ?? String(name)]}
          />
          {targetKcal != null && <ReferenceLine y={targetKcal} stroke="var(--color-muted)" strokeDasharray="6 4" />}
          <Bar dataKey="kcal_in" fill="var(--color-accent)" isAnimationActive={false} />
          <Bar dataKey="kcal_out" fill="var(--color-muted)" isAnimationActive={false} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  )
}
