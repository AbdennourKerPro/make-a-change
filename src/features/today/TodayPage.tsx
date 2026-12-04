import { ChevronRight, Dumbbell, Flame, Scale, UtensilsCrossed } from 'lucide-react'
import { Link } from 'react-router'
import { useActiveDates, useDailySummary } from '@/api/summary'
import { useMealsByDate } from '@/api/meals'
import { useProfile } from '@/api/profile'
import { useWeighIns } from '@/api/weighIns'
import { useWorkoutsByDate, useWorkoutsCount } from '@/api/workouts'
import { Gauge } from '@/components/Gauge'
import { RefereeLights } from '@/components/RefereeLights'
import { calorieBudget, withinTarget } from '@/lib/calc/balance'
import { macroTargets, macrosEaten } from '@/lib/calc/macros'
import { ACTIVITIES } from '@/lib/calc/met'
import { computeMilestones, recentMilestone } from '@/lib/calc/milestones'
import { goalProgress } from '@/lib/calc/progress'
import { bestStreak, currentStreak } from '@/lib/calc/streak'
import { dayVerdict } from '@/lib/calc/verdict'
import { addDaysISO } from '@/lib/dates'
import { formatInt, formatKg } from '@/lib/format'
import { dailyMessage, verdictLine } from '@/lib/motivation'
import { useToday } from '@/lib/useToday'
import { MEAL_TYPE_LABELS } from '@/features/meals/mealTypes'

const ICON = { size: 20, strokeWidth: 1.75, 'aria-hidden': true } as const

export default function TodayPage() {
  const todayDate = useToday()
  const yesterday = addDaysISO(todayDate, -1)
  const profile = useProfile()
  const summary = useDailySummary(yesterday, todayDate)
  const meals = useMealsByDate(todayDate)
  const workouts = useWorkoutsByDate(todayDate)
  const weighIns = useWeighIns()
  const activeDates = useActiveDates()
  const workoutsCount = useWorkoutsCount()

  const failed = [profile, summary, meals, workouts, weighIns, activeDates, workoutsCount].find((q) => q.isError)
  if (failed) {
    return (
      <p role="alert" className="alert">
        Impossible de charger tes données : {failed.error?.message}
      </p>
    )
  }
  if (
    profile.data === undefined ||
    summary.data === undefined ||
    meals.data === undefined ||
    workouts.data === undefined ||
    weighIns.data === undefined ||
    activeDates.data === undefined ||
    workoutsCount.data === undefined
  ) {
    return <p className="loading">Chargement…</p>
  }

  const target = profile.data.daily_calorie_target
  const todayRow = summary.data.find((r) => r.entry_date === todayDate)
  const yesterdayRow = summary.data.find((r) => r.entry_date === yesterday)
  const kcalIn = todayRow?.kcal_in ?? 0
  const kcalOut = todayRow?.kcal_out ?? 0
  const budget = calorieBudget(kcalOut, target)

  const weighPoints = weighIns.data.map((w) => ({ date: w.entry_date, value: w.weight_kg }))
  const todayWeight = weighIns.data.find((w) => w.entry_date === todayDate)
  const latestWeight = weighIns.data[weighIns.data.length - 1]
  const startKg = profile.data.start_weight_kg
  const goalKg = profile.data.goal_weight_kg
  const progress =
    startKg !== null && goalKg !== null && latestWeight ? goalProgress(startKg, latestWeight.weight_kg, goalKg) : null
  const macroGoal = macroTargets(target, latestWeight?.weight_kg ?? startKg)
  const macros = macrosEaten(meals.data)
  const macrosMissing =
    meals.data.length > 0 && meals.data.every((m) => m.protein_g === null && m.carbs_g === null && m.fat_g === null)

  const verdict = dayVerdict({
    kcalIn,
    kcalOut,
    target,
    workouts: workouts.data.length,
    weighedIn: todayWeight !== undefined,
  })
  const streak = currentStreak(activeDates.data, todayDate)
  const best = bestStreak(activeDates.data)
  const milestones = computeMilestones({
    activeDates: activeDates.data,
    weighIns: weighPoints,
    workoutsCount: workoutsCount.data,
    startKg,
    goalKg,
    today: todayDate,
  })
  const message = dailyMessage({
    today: todayDate,
    currentStreak: streak,
    hasEntryToday: activeDates.data.includes(todayDate),
    yesterdayOnTarget: withinTarget(yesterdayRow?.kcal_in ?? 0, yesterdayRow?.kcal_out ?? 0, target),
    newMilestone: recentMilestone(milestones, todayDate)?.label ?? null,
  })

  const hasEntries = meals.data.length > 0 || workouts.data.length > 0 || todayWeight !== undefined

  return (
    <>
      <h1 className="sr-only">Aujourd'hui</h1>

      <section className="plate board" aria-label="Calories du jour">
        <Gauge value={kcalIn} total={budget} label="Calories" unit="kcal" size="lg" />

        {macroGoal && (
          <div className="gauges" aria-label="Macronutriments du jour">
            <Gauge value={macros.protein} total={macroGoal.protein} label="Protéines" unit="g" />
            <Gauge value={macros.carbs} total={macroGoal.carbs} label="Glucides" unit="g" />
            <Gauge value={macros.fat} total={macroGoal.fat} label="Lipides" unit="g" />
          </div>
        )}
        {macroGoal && macrosMissing && (
          <p className="field-hint">Ajoute protéines, glucides et lipides à tes repas pour faire tourner ces jauges.</p>
        )}

        <dl className="figures">
          <div>
            <dt>Mangées</dt>
            <dd>{formatInt(kcalIn)}</dd>
          </div>
          <div>
            <dt>Dépensées</dt>
            <dd>{formatInt(kcalOut)}</dd>
          </div>
          <div>
            <dt>Cible</dt>
            <dd>{target !== null ? formatInt(target) : '—'}</dd>
          </div>
        </dl>

        <RefereeLights
          verdict={verdict}
          links={{
            kcal: `/meals/new?date=${todayDate}`,
            workout: `/workouts/new?date=${todayDate}`,
            weight: `/weight?date=${todayDate}`,
          }}
        />
        <p className="verdict" role="status">
          {verdictLine(verdict)}
        </p>
      </section>

      <div className="stack">
        <p className="streak-line">
          <strong>{streak} j</strong>
          <span>de série · record {best} j</span>
        </p>
        <p className="coach">{message}</p>
      </div>

      <section className="plate" aria-labelledby="weight-title">
        <div className="plate-head">
          <h2 id="weight-title" className="section-title">
            Poids
          </h2>
          <Link to={`/weight?date=${todayDate}`}>{todayWeight ? 'Modifier' : 'Me peser'}</Link>
        </div>
        {latestWeight ? (
          <p>
            <span className="figure-big">{formatKg(latestWeight.weight_kg)}</span>
            <span className="figure-unit">kg</span>
            {!todayWeight && <span className="row-sub"> · dernière pesée</span>}
          </p>
        ) : (
          <p className="lead">Pas encore de pesée.</p>
        )}
        {progress && goalKg !== null && (
          <>
            <progress
              className="meter"
              max={100}
              value={progress.percent}
              aria-label={`${progress.percent} % du chemin vers l'objectif`}
            />
            <p className="lead">
              {progress.direction === 'maintain'
                ? `Objectif : tenir ${formatKg(goalKg)} kg.`
                : progress.remainingKg === 0
                  ? `Objectif de ${formatKg(goalKg)} kg atteint.`
                  : `Encore ${formatKg(progress.remainingKg)} kg jusqu'à ${formatKg(goalKg)} kg · ${formatInt(progress.percent)} % du chemin.`}
            </p>
          </>
        )}
      </section>

      <section aria-labelledby="entries-title" className="stack">
        <div className="plate-head">
          <h2 id="entries-title" className="section-title">
            Saisies du jour
          </h2>
          <Link to={`/journal/${todayDate}`}>Journal</Link>
        </div>
        {!hasEntries ? (
          <p className="lead">Rien de noté. Touche une lumière éteinte ou le bouton + pour commencer.</p>
        ) : (
          <ul className="rows">
            {meals.data.map((m) => (
              <li key={m.id}>
                <Link to={`/meals/${m.id}`} className="row-link">
                  <UtensilsCrossed {...ICON} className="row-icon" />
                  <span className="row-main">
                    <span className="row-title">{m.name}</span>
                    <span className="row-sub">{MEAL_TYPE_LABELS[m.meal_type]}</span>
                  </span>
                  <span className="row-value">{formatInt(m.calories)} kcal</span>
                  <ChevronRight {...ICON} className="row-chevron" />
                </Link>
              </li>
            ))}
            {workouts.data.map((w) => (
              <li key={w.id}>
                <Link to={`/workouts/${w.id}`} className="row-link">
                  <Dumbbell {...ICON} className="row-icon" />
                  <span className="row-main">
                    <span className="row-title">{ACTIVITIES[w.activity]?.label ?? w.activity}</span>
                    <span className="row-sub">{w.duration_min} min</span>
                  </span>
                  <span className="row-value">
                    <Flame size={14} aria-hidden /> {formatInt(w.calories_burned)} kcal
                  </span>
                  <ChevronRight {...ICON} className="row-chevron" />
                </Link>
              </li>
            ))}
            {todayWeight && (
              <li>
                <Link to={`/weight?date=${todayDate}`} className="row-link">
                  <Scale {...ICON} className="row-icon" />
                  <span className="row-main">
                    <span className="row-title">Pesée</span>
                  </span>
                  <span className="row-value">{formatKg(todayWeight.weight_kg)} kg</span>
                  <ChevronRight {...ICON} className="row-chevron" />
                </Link>
              </li>
            )}
          </ul>
        )}
      </section>
    </>
  )
}
