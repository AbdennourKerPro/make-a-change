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
