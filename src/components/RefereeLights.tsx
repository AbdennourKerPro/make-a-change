import { Link } from 'react-router'
import type { DayVerdict, Light } from '@/lib/calc/verdict'

const LIGHTS: { key: 'kcal' | 'workout' | 'weight'; label: string; spoken: string }[] = [
  { key: 'kcal', label: 'Calories', spoken: 'Calories' },
  { key: 'workout', label: 'Séance', spoken: 'Séance' },
  { key: 'weight', label: 'Pesée', spoken: 'Pesée' },
]

const STATE_WORDS: Record<Light, string> = {
  valid: 'validée',
  invalid: 'budget dépassé',
  pending: 'à faire',
}

type RefereeLightsProps = {
  verdict: DayVerdict
  /** When given, each light links to the action that turns it white. */
  links?: { kcal: string; workout: string; weight: string }
  compact?: boolean
}

/** The day's verdict as three referee lights: white valid, red over budget, unlit still to do. */
export function RefereeLights({ verdict, links, compact = false }: RefereeLightsProps) {
  return (
    <ul
      className={compact ? 'lights lights-compact' : 'lights'}
      aria-label="Verdict de la journée"
      data-complete={verdict.valid === 3}
    >
      {LIGHTS.map(({ key, label, spoken }) => {
        const state = verdict[key]
        const content = (
          <>
            <span className="lamp" aria-hidden="true" />
            <span>{label}</span>
          </>
        )
        const aria = `${spoken} : ${STATE_WORDS[state]}`
        return (
          <li key={key}>
            {links ? (
              <Link to={links[key]} className="light" data-state={state} aria-label={aria}>
                {content}
              </Link>
            ) : (
              <span className="light" data-state={state} aria-label={aria} role="img">
                {content}
              </span>
            )}
          </li>
        )
      })}
    </ul>
  )
}
