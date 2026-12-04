import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { TrendPoint } from '@/lib/calc/trend'
import { formatFr } from '@/lib/dates'
import { formatKg } from '@/lib/format'
import { axisLine, axisTick, gridStroke, tooltipCursor, tooltipLabelStyle, tooltipStyle } from './chartTheme'

type WeightChartProps = {
  /** Raw weigh-ins with their moving average, ascending by date. */
  data: TrendPoint[]
  goalKg?: number | null
  height?: number
}

/** Raw weigh-ins as sand dots, 7-day moving average as a warm-white line, optional goal line. */
export function WeightChart({ data, goalKg, height = 220 }: WeightChartProps) {
  if (data.length === 0) return <p className="lead">Pas encore de pesée sur cette période.</p>

  return (
    <div role="img" aria-label="Courbe de poids avec moyenne sur 7 jours">
      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid stroke={gridStroke} strokeDasharray="2 4" vertical={false} />
          <XAxis
            dataKey="date"
            tickFormatter={(d: string) => formatFr(d, 'd MMM')}
            minTickGap={28}
            tick={axisTick}
            axisLine={axisLine}
            tickLine={false}
          />
          <YAxis
            domain={['auto', 'auto']}
            tickFormatter={(v: number) => formatKg(v)}
            width={40}
            tick={axisTick}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={tooltipStyle}
            labelStyle={tooltipLabelStyle}
            cursor={tooltipCursor}
            labelFormatter={(d) => formatFr(String(d), 'EEEE d MMMM')}
            formatter={(value, name) => [`${formatKg(Number(value))} kg`, name === 'avg' ? 'Moyenne 7 j' : 'Pesée']}
          />
          {goalKg != null && (
            <ReferenceLine y={goalKg} stroke="var(--color-reference)" strokeDasharray="6 4" ifOverflow="extendDomain" />
          )}
          <Line
            dataKey="value"
            stroke="none"
            dot={{ r: 2.5, fill: 'var(--color-series-raw)', strokeWidth: 0 }}
            activeDot={{ r: 4, fill: 'var(--color-fg)' }}
            isAnimationActive={false}
          />
          <Line
            dataKey="avg"
            stroke="var(--color-series-trend)"
            strokeWidth={2.5}
            dot={false}
            activeDot={{ r: 4, fill: 'var(--color-fg)' }}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
      <p className="legend" aria-hidden="true">
        <span className="swatch" style={{ background: 'var(--color-series-trend)' }} />
        Moyenne 7 j
        <span className="swatch" style={{ background: 'var(--color-series-raw)', borderRadius: '50%' }} />
        Pesées
        {goalKg != null && (
          <>
            <span className="swatch swatch-line" />
            Objectif {formatKg(goalKg)} kg
          </>
        )}
      </p>
    </div>
  )
}
