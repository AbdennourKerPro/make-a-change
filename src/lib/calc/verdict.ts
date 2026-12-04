/** State of one referee light: white (valid), red (no lift: over budget), or unlit (not done yet). */
export type Light = 'valid' | 'invalid' | 'pending'

export type DayVerdict = {
  kcal: Light
  workout: Light
  weight: Light
  /** Number of white lights, 0 to 3. */
  valid: number
}

/**
 * The day judged like a lift by three referees:
 * calories (white while within target, red once over it, unlit before the first meal),
 * workout (white once a session is logged), weigh-in (white once logged).
 */
export function dayVerdict(input: {
  kcalIn: number
  kcalOut: number
  target: number | null
  workouts: number
  weighedIn: boolean
}): DayVerdict {
  const { kcalIn, kcalOut, target, workouts, weighedIn } = input
  const kcal: Light = kcalIn <= 0 ? 'pending' : target !== null && kcalIn - kcalOut > target ? 'invalid' : 'valid'
  const workout: Light = workouts > 0 ? 'valid' : 'pending'
  const weight: Light = weighedIn ? 'valid' : 'pending'
  const valid = [kcal, workout, weight].filter((l) => l === 'valid').length
  return { kcal, workout, weight, valid }
}
