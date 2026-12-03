export type GoalProgress = {
  /** Share of the way from start to goal, clamped to 0..100. */
  percent: number
  /** Kilograms still to go (0 once the goal is reached or passed). */
  remainingKg: number
  direction: 'lose' | 'gain' | 'maintain'
}

const round1 = (n: number) => Math.round(n * 10) / 10
const round2 = (n: number) => Math.round(n * 100) / 100

export function goalProgress(startKg: number, currentKg: number, goalKg: number): GoalProgress {
  if (goalKg === startKg) {
    return { percent: 100, remainingKg: round2(Math.abs(currentKg - goalKg)), direction: 'maintain' }
  }
  const direction = goalKg < startKg ? 'lose' : 'gain'
  const done = direction === 'lose' ? startKg - currentKg : currentKg - startKg
  const total = Math.abs(startKg - goalKg)
  const percent = Math.min(100, Math.max(0, (done / total) * 100))
  const remaining = direction === 'lose' ? currentKg - goalKg : goalKg - currentKg
  return { percent: round1(percent), remainingKg: round2(Math.max(0, remaining)), direction }
}
