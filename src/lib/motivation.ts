export type MotivationContext = {
  /** Local date, YYYY-MM-DD. Drives the deterministic message choice. */
  today: string
  currentStreak: number
  hasEntryToday: boolean
  /** Whether yesterday's calories stayed within target (null when unknown). */
  yesterdayOnTarget: boolean | null
  /** Label of a milestone reached recently, if any. */
  newMilestone?: string | null
}

const MILESTONE = ['Jalon validé : {m}. Prochain objectif, maintenant.', '{m}, c’est fait. On ne relâche rien.']

const STREAK = [
  'La série tient. Tu ne la casses pas aujourd’hui.',
  'La régularité, c’est ça qui fait le résultat. Continue.',
  'Pas de jour off pour la saisie. Note tout, encore aujourd’hui.',
  'Chaque jour compte, celui-ci aussi.',
]

const ON_TARGET = [
  'Hier, cible tenue. Refais exactement pareil aujourd’hui.',
  'Objectif calorique respecté hier. Pas de relâchement.',
  'Hier était propre. Aujourd’hui doit l’être aussi.',
]

const NUDGE = [
  'Rien de noté aujourd’hui. Premier repas, première pesée : maintenant.',
  'Trente secondes. Note ta journée, pas d’excuse.',
  'Ce qui n’est pas noté ne compte pas. Commence.',
]

const GENERIC = [
  'Un jour à la fois, mais chaque jour.',
  'Pas besoin d’être parfait. Il faut être régulier.',
  'Chaque saisie te rapproche de l’objectif. Continue.',
  'Tu es là, c’est le début. Maintenant, exécute.',
]

/** Same input => same output, so the message does not flicker between renders. */
function hash(s: string): number {
  let h = 0
  for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return h
}

function pick(pool: string[], seed: string): string {
  return pool[hash(seed) % pool.length]
}

/** One short French sentence picked by priority: milestone, streak, on-target, nudge, generic. */
export function dailyMessage(ctx: MotivationContext): string {
  if (ctx.newMilestone) {
    return pick(MILESTONE, ctx.today).replace('{m}', ctx.newMilestone)
  }
  if (ctx.currentStreak >= 3) {
    return pick(STREAK, ctx.today)
  }
  if (ctx.yesterdayOnTarget === true) {
    return pick(ON_TARGET, ctx.today)
  }
  if (!ctx.hasEntryToday) {
    return pick(NUDGE, ctx.today)
  }
  return pick(GENERIC, ctx.today)
}

export const MESSAGE_COUNT = MILESTONE.length + STREAK.length + ON_TARGET.length + NUDGE.length + GENERIC.length

/** The coach's one-line reading of the three referee lights. */
export function verdictLine(v: { kcal: string; valid: number }): string {
  if (v.kcal === 'invalid') return 'Lumière rouge sur les calories : budget dépassé. Rattrape-toi demain.'
  switch (v.valid) {
    case 3:
      return 'Trois lumières allumées. Journée validée.'
    case 2:
      return 'Deux lumières allumées. Il en manque une.'
    case 1:
      return 'Une lumière allumée. Ce n’est pas suffisant.'
    default:
      return 'Aucune lumière pour l’instant. La journée commence.'
  }
}
