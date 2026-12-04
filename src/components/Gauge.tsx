import { formatInt } from '@/lib/format'

const TICKS = 60
const R = 80

type GaugeProps = {
  /** Amount consumed so far. */
  value: number
  /** Recommended amount for the day; null when there is none (the dial stays empty). */
  total: number | null
  label: string
  unit: string
  size?: 'lg' | 'sm'
}

/**
 * Stopwatch dial that counts down: the ring and its ticks start full and empty as `value`
 * eats into `total`. Past the total the ring is empty and the figure shows the excess.
 */
export function Gauge({ value, total, label, unit, size = 'sm' }: GaugeProps) {
  const remaining = total === null ? null : total - value
  const over = remaining !== null && remaining < 0
  const fraction = total ? Math.min(1, Math.max(0, (remaining ?? 0) / total)) : 0
  const lit = Math.round(fraction * TICKS)
  const tip = (fraction * 360 - 90) * (Math.PI / 180)

  const figure = remaining === null ? value : Math.abs(remaining)
  const caption =
    remaining === null ? `${unit} mangés` : over ? `${unit} de trop` : size === 'lg' ? `${unit} restantes` : unit
  const spoken =
    remaining === null
      ? `${label} : ${formatInt(value)} ${unit} consommés`
      : `${label} : ${formatInt(figure)} ${unit} ${over ? 'de trop' : 'restants'} sur ${formatInt(total ?? 0)}`

  return (
    <figure className={`gauge gauge-${size}`} data-over={over}>
      <div
        className="gauge-dial"
        role="meter"
        aria-label={spoken}
        aria-valuemin={0}
        aria-valuemax={total ?? 0}
        aria-valuenow={Math.max(0, remaining ?? 0)}
      >
        <svg viewBox="0 0 200 200" aria-hidden="true">
          {size === 'lg' && (
            <>
              <rect className="gauge-crown" x="90" y="0" width="20" height="9" rx="2" />
              <rect className="gauge-crown" x="94" y="8" width="12" height="6" />
            </>
          )}
          <circle className="gauge-face" cx="100" cy="100" r="95" />
          {Array.from({ length: TICKS }, (_, i) => {
            const major = i % 5 === 0
            return (
              <line
                key={i}
                className="gauge-tick"
                data-lit={i < lit}
                data-major={major}
                x1="100"
                y1={major ? 9 : 11}
                x2="100"
                y2="16"
                transform={`rotate(${(i * 360) / TICKS} 100 100)`}
              />
            )
          })}
          <circle className="gauge-track" cx="100" cy="100" r={R} />
          <circle
            className="gauge-arc"
            cx="100"
            cy="100"
            r={R}
            pathLength={100}
            strokeDasharray={`${fraction * 100} 100`}
            transform="rotate(-90 100 100)"
          />
          {fraction > 0 && (
            <circle className="gauge-tip" cx={100 + R * Math.cos(tip)} cy={100 + R * Math.sin(tip)} r="5" />
          )}
        </svg>
        <p className="gauge-readout">
          <span className="gauge-number">{formatInt(figure)}</span>
          <span className="gauge-unit">{caption}</span>
        </p>
      </div>
      <figcaption className="gauge-label">
        {label}
        {total !== null && size === 'sm' && (
          <span className="gauge-of">
            {formatInt(value)} / {formatInt(total)} {unit}
          </span>
        )}
      </figcaption>
    </figure>
  )
}
