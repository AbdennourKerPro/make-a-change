/**
 * Daily energy balance. `net` = eaten - burned.
 * `remaining` = target - eaten + burned (null without a target); negative when over target.
 */
export function dailyBalance(
  kcalIn: number,
  kcalOut: number,
  target: number | null,
): { net: number; remaining: number | null } {
  return {
    net: kcalIn - kcalOut,
    remaining: target === null ? null : target - kcalIn + kcalOut,
  }
}

/** Calories available for the day: target plus what was burned (null without a target). */
export function calorieBudget(kcalOut: number, target: number | null): number | null {
  return target === null ? null : target + kcalOut
}

/**
 * Whether a day stayed within target (eaten - burned <= target).
 * Null when it cannot be judged: no target, or nothing eaten that day.
 */
export function withinTarget(kcalIn: number, kcalOut: number, target: number | null): boolean | null {
  if (target === null || kcalIn <= 0) return null
  return kcalIn - kcalOut <= target
}
