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

const MILESTONE = [
  'Bravo, jalon atteint : {m} !',
  'Nouveau jalon débloqué : {m}. Continue comme ça !',
]

const STREAK = [
  '{n} jours d\'affilée : la régularité paie.',
  'Ta série de {n} jours montre que tu tiens le cap.',
  '{n} jours de suite, ne casse pas la chaîne aujourd\'hui !',
  'Série en cours : {n} jours. Chaque jour compte.',
]

const ON_TARGET = [
  'Hier, tu as tenu ton objectif calorique. Même chose aujourd\'hui ?',
  'Objectif calorique respecté hier, joli travail.',
  'Tu as bien géré hier : garde ce rythme.',
]

const NUDGE = [
  'Rien de noté aujourd\'hui : un repas, une pesée ou une séance suffit pour commencer.',
  'Prends 30 secondes pour noter ta journée.',
  'Un petit pas aujourd\'hui vaut mieux que rien : note ton premier repas.',
]

const GENERIC = [
  'Un jour à la fois, c\'est comme ça qu\'on change.',
  'Ce n\'est pas parfait qu\'il faut être, c\'est régulier.',
  'Chaque saisie te rapproche de ton objectif.',
  'Tu fais déjà mieux qu\'hier : tu es là.',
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
    return pick(STREAK, ctx.today).replace('{n}', String(ctx.currentStreak))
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
