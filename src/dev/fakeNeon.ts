/*
 * DEV ONLY — in-memory stand-in for the Neon client, wired by vite.demo.config.ts.
 * It never ships: the production build resolves @/lib/neon to the real client.
 * All data below is synthetic, generated for design review.
 *
 * URL options: ?scenario=over|empty  ?auth=out
 */
import { addDaysISO, today } from '@/lib/dates'

type Row = Record<string, unknown>
type Result = { data: unknown; error: { message: string } | null }

const params = new URLSearchParams(window.location.search)
const scenario = params.get('scenario')
const signedOut = params.get('auth') === 'out'
const USER = 'demo-user'
const todayDate = today()

// Deterministic pseudo-random numbers so every reload looks the same.
let seed = 42
const rand = () => {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647
}

const MEALS: [string, string, number][] = [
  ['breakfast', 'Flocons d’avoine, banane, whey', 520],
  ['breakfast', 'Omelette 3 œufs, pain complet', 480],
  ['lunch', 'Poulet riz brocolis', 690],
  ['lunch', 'Bowl saumon quinoa', 740],
  ['snack', 'Skyr et amandes', 260],
  ['snack', 'Pomme, beurre de cacahuète', 230],
  ['dinner', 'Steak haché, patates douces', 780],
  ['dinner', 'Lentilles corail, épinards', 610],
]
const ACTIVITY_ROTATION = ['running', 'strength', 'cycling', 'strength', 'hiit', 'walking']

const tables: Record<string, Row[]> = { profiles: [], meals: [], meal_templates: [], workouts: [], weigh_ins: [] }
let nextId = 1
const id = () => `demo-${nextId++}`

tables.profiles.push({
  id: USER,
  display_name: 'Abdennour',
  sex: 'male',
  birth_date: '1994-03-12',
  height_cm: 180,
  activity_level: 'moderate',
  start_weight_kg: 85,
  goal_weight_kg: 78,
  daily_calorie_target: 2300,
  created_at: '2026-10-01T08:00:00Z',
  updated_at: '2026-10-01T08:00:00Z',
})

for (const [name, cal] of [
  ['Poulet riz brocolis', 690],
  ['Skyr et amandes', 260],
  ['Flocons d’avoine, banane, whey', 520],
] as const) {
  tables.meal_templates.push({
    id: id(),
    user_id: USER,
    name,
    meal_type: null,
    calories: cal,
    protein_g: null,
    carbs_g: null,
    fat_g: null,
    created_at: '',
  })
}

if (scenario !== 'empty') {
  // 63 days of history; weight trends from 85 kg toward 81.4 kg with daily noise.
  for (let back = 62; back >= 1; back--) {
    if (back === 5) continue // one fully missed day: the current streak restarts after it
    const date = addDaysISO(todayDate, -back)
    const progress = (62 - back) / 61
    if (back % 9 !== 4) {
      const weight = 85 - 3.6 * progress + (rand() - 0.5) * 0.9
      tables.weigh_ins.push({
        id: id(),
        user_id: USER,
        entry_date: date,
        weight_kg: Math.round(weight * 10) / 10,
        note: null,
        created_at: '',
      })
    }
    if (back % 11 === 6) continue // a few unlogged days break streaks
    for (const type of ['breakfast', 'lunch', 'snack', 'dinner']) {
      if (type === 'snack' && rand() < 0.4) continue
      const options = MEALS.filter((m) => m[0] === type)
      const [, name, cal] = options[Math.floor(rand() * options.length)]
      tables.meals.push({
        id: id(),
        user_id: USER,
        entry_date: date,
        meal_type: type,
        name,
        calories: cal + Math.round((rand() - 0.5) * 80),
        protein_g: null,
        carbs_g: null,
        fat_g: null,
        notes: null,
        created_at: `${date}T12:00:00Z`,
      })
    }
    if (back % 7 === 1 || back % 7 === 3 || back % 7 === 5) {
      const activity = ACTIVITY_ROTATION[back % ACTIVITY_ROTATION.length]
      const minutes = 35 + Math.round(rand() * 30)
      tables.workouts.push({
        id: id(),
        user_id: USER,
        entry_date: date,
        activity,
        duration_min: minutes,
        calories_burned: Math.round(minutes * 8.5),
        notes: null,
        created_at: `${date}T18:00:00Z`,
      })
    }
  }

  // Today: two meals and one session, no weigh-in yet (2 of 3 lights).
  const todayMeals: [string, string, number][] =
    scenario === 'over'
      ? [
          ['breakfast', 'Viennoiseries, café', 740],
          ['lunch', 'Burger frites', 1250],
          ['dinner', 'Pizza 4 fromages', 1100],
        ]
      : [
          ['breakfast', 'Flocons d’avoine, banane, whey', 520],
          ['lunch', 'Poulet riz brocolis', 840],
        ]
  for (const [type, name, cal] of todayMeals) {
    tables.meals.push({
      id: id(),
      user_id: USER,
      entry_date: todayDate,
      meal_type: type,
      name,
      calories: cal,
      // Today's meals carry macros (25 / 45 / 30 % of calories) so the macro gauges move in the demo.
      protein_g: Math.round((cal * 0.25) / 4),
      carbs_g: Math.round((cal * 0.45) / 4),
      fat_g: Math.round((cal * 0.3) / 9),
      notes: null,
      created_at: `${todayDate}T12:00:00Z`,
    })
  }
  tables.workouts.push({
    id: id(),
    user_id: USER,
    entry_date: todayDate,
    activity: 'running',
    duration_min: 30,
    calories_burned: 300,
    notes: null,
    created_at: `${todayDate}T07:00:00Z`,
  })
}

class Query implements PromiseLike<Result> {
  private filters: ((r: Row) => boolean)[] = []
  private sorts: { col: string; asc: boolean }[] = []
  private max: number | null = null
  private offset = 0
  private mode: 'many' | 'single' | 'maybe' = 'many'
  private table: string
  private op: 'select' | 'insert' | 'update' | 'delete'
  private payload: Row | null

  constructor(table: string, op: 'select' | 'insert' | 'update' | 'delete', payload: Row | null = null) {
    this.table = table
    this.op = op
    this.payload = payload
  }

  select() {
    return this
  }
  eq(col: string, value: unknown) {
    this.filters.push((r) => r[col] === value)
    return this
  }
  gte(col: string, value: string) {
    this.filters.push((r) => String(r[col]) >= value)
    return this
  }
  lte(col: string, value: string) {
    this.filters.push((r) => String(r[col]) <= value)
    return this
  }
  order(col: string, opts?: { ascending?: boolean }) {
    this.sorts.push({ col, asc: opts?.ascending ?? true })
    return this
  }
  limit(n: number) {
    this.max = n
    return this
  }
  range(from: number, to: number) {
    this.offset = from
    this.max = to - from + 1
    return this
  }
  single() {
    this.mode = 'single'
    return this
  }
  maybeSingle() {
    this.mode = 'maybe'
    return this
  }

  private run(): Result {
    const rows = tables[this.table]
    if (this.op === 'insert' && this.payload) {
      const row = { id: id(), user_id: USER, created_at: new Date().toISOString(), ...this.payload }
      rows.push(row)
      return { data: row, error: null }
    }
    let matched = rows.filter((r) => this.filters.every((f) => f(r)))
    if (this.op === 'update' && this.payload) {
      matched.forEach((r) => Object.assign(r, this.payload))
    }
    if (this.op === 'delete') {
      tables[this.table] = rows.filter((r) => !matched.includes(r))
      return { data: null, error: null }
    }
    for (const { col, asc } of [...this.sorts].reverse()) {
      matched = [...matched].sort((a, b) => String(a[col]).localeCompare(String(b[col])) * (asc ? 1 : -1))
    }
    matched = matched.slice(this.offset, this.max === null ? undefined : this.offset + this.max)
    if (this.mode === 'many') return { data: matched, error: null }
    return { data: matched[0] ?? null, error: null }
  }

  then<A = Result, B = never>(
    onfulfilled?: ((value: Result) => A | PromiseLike<A>) | null,
    onrejected?: ((reason: unknown) => B | PromiseLike<B>) | null,
  ): PromiseLike<A | B> {
    // A short delay keeps loading states honest during review.
    return new Promise<Result>((resolve) => setTimeout(() => resolve(this.run()), 120)).then(onfulfilled, onrejected)
  }
}

function sum(rows: Row[], key: string) {
  return rows.reduce((t, r) => t + Number(r[key]), 0)
}

async function rpc(name: string, args: Record<string, string | number | null> = {}): Promise<Result> {
  if (name === 'ensure_profile') return { data: tables.profiles[0], error: null }
  if (name === 'active_dates') {
    const dates = new Set([...tables.meals, ...tables.workouts, ...tables.weigh_ins].map((r) => String(r.entry_date)))
    return { data: [...dates].sort(), error: null }
  }
  if (name === 'daily_summary') {
    const from = String(args.p_from)
    const to = String(args.p_to)
    const dates = new Set(
      [...tables.meals, ...tables.workouts].map((r) => String(r.entry_date)).filter((d) => d >= from && d <= to),
    )
    const data = [...dates].sort().map((d) => {
      const w = tables.workouts.filter((r) => r.entry_date === d)
      return {
        entry_date: d,
        kcal_in: sum(
          tables.meals.filter((r) => r.entry_date === d),
          'calories',
        ),
        kcal_out: sum(w, 'calories_burned'),
        workout_min: sum(w, 'duration_min'),
      }
    })
    return { data, error: null }
  }
  if (name === 'upsert_weigh_in') {
    const existing = tables.weigh_ins.find((r) => r.entry_date === args.p_entry_date)
    if (existing) Object.assign(existing, { weight_kg: args.p_weight_kg, note: args.p_note ?? null })
    else
      tables.weigh_ins.push({
        id: id(),
        user_id: USER,
        entry_date: args.p_entry_date,
        weight_kg: args.p_weight_kg,
        note: args.p_note ?? null,
        created_at: '',
      })
    return { data: existing ?? tables.weigh_ins.at(-1), error: null }
  }
  return { data: null, error: { message: `rpc ${name} not faked` } }
}

const session = signedOut
  ? null
  : { session: { id: 'demo-session' }, user: { id: USER, email: 'demo@mac.local', name: 'Abdennour' } }

export const neon = {
  from: (table: string) => ({
    select: () => new Query(table, 'select'),
    insert: (row: Row) => new Query(table, 'insert', row),
    update: (patch: Row) => new Query(table, 'update', patch),
    delete: () => new Query(table, 'delete'),
  }),
  rpc,
  auth: {
    useSession: () => ({ data: session, isPending: false, refetch: async () => {} }),
    getSession: async () => ({ data: session, error: null }),
    signOut: async () => ({ data: null, error: null }),
    emailOtp: { sendVerificationOtp: async () => ({ data: {}, error: null }) },
    signIn: { emailOtp: async () => ({ data: {}, error: null }) },
  },
}
