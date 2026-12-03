import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { TrendPoint } from '@/lib/calc/trend'
import { formatFr } from '@/lib/dates'

type WeightChartProps = {
  /** Raw weigh-ins with their moving average, ascending by date. */
  data: TrendPoint[]
  goalKg?: number | null
  height?: number
}

/** Raw weigh-ins as dots, 7-day moving average as a line, optional horizontal goal line. */
export function WeightChart({ data, goalKg, height = 220 }: WeightChartProps) {
  if (data.length === 0) return <p>Pas encore de pesée sur cette période.</p>

  return (
    <div role="img" aria-label="Courbe de poids avec moyenne sur 7 jours">
      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
          <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" />
          <XAxis dataKey="date" tickFormatter={(d: string) => formatFr(d, 'd MMM')} minTickGap={24} />
          <YAxis domain={['auto', 'auto']} unit=" kg" width={64} />
          <Tooltip
            labelFormatter={(d) => formatFr(String(d), 'd MMMM yyyy')}
            formatter={(value, name) => [`${value} kg`, name === 'avg' ? 'Moyenne 7 j' : 'Pesée']}
          />
          {goalKg != null && <ReferenceLine y={goalKg} stroke="var(--color-muted)" strokeDasharray="6 4" />}
          <Line dataKey="value" stroke="none" dot={{ r: 3, fill: 'var(--color-muted)' }} isAnimationActive={false} />
          <Line
            dataKey="avg"
            stroke="var(--color-accent)"
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
