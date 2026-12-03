import { Link } from 'react-router'
import { useActiveDates, useDailySummary } from '@/api/summary'
import { useMealsByDate } from '@/api/meals'
import { useProfile } from '@/api/profile'
import { useWeighIns } from '@/api/weighIns'
import { useWorkoutsByDate, useWorkoutsCount } from '@/api/workouts'
import { calorieBudget, dailyBalance, withinTarget } from '@/lib/calc/balance'
import { computeMilestones, recentMilestone } from '@/lib/calc/milestones'
import { goalProgress } from '@/lib/calc/progress'
import { bestStreak, currentStreak } from '@/lib/calc/streak'
import { ACTIVITIES } from '@/lib/calc/met'
import { addDaysISO, formatFr } from '@/lib/dates'
import { dailyMessage } from '@/lib/motivation'
import { useToday } from '@/lib/useToday'
import { MEAL_TYPE_LABELS } from '@/features/meals/mealTypes'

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
      <p role="alert" className="error">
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
    return <p>Chargement…</p>
  }

  const target = profile.data.daily_calorie_target
  const todayRow = summary.data.find((r) => r.entry_date === todayDate)
  const yesterdayRow = summary.data.find((r) => r.entry_date === yesterday)
  const kcalIn = todayRow?.kcal_in ?? 0
  const kcalOut = todayRow?.kcal_out ?? 0
  const balance = dailyBalance(kcalIn, kcalOut, target)
  const budget = calorieBudget(kcalOut, target)

  const weighPoints = weighIns.data.map((w) => ({ date: w.entry_date, value: w.weight_kg }))
  const todayWeight = weighIns.data.find((w) => w.entry_date === todayDate)
  const latestWeight = weighIns.data[weighIns.data.length - 1]
  const startKg = profile.data.start_weight_kg
  const goalKg = profile.data.goal_weight_kg
  const progress =
    startKg !== null && goalKg !== null && latestWeight ? goalProgress(startKg, latestWeight.weight_kg, goalKg) : null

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
      <h1>Aujourd'hui</h1>
      <p>{formatFr(todayDate, 'EEEE d MMMM')}</p>
      <p role="status">{message}</p>

      <section>
        <h2>Calories</h2>
        <ul>
          <li>Mangées : {kcalIn} kcal</li>
          <li>Dépensées : {kcalOut} kcal</li>
          {balance.remaining !== null && (
            <li>
              {balance.remaining >= 0
                ? `Restantes : ${balance.remaining} kcal`
                : `Dépassement : ${Math.abs(balance.remaining)} kcal`}
            </li>
          )}
        </ul>
        {budget !== null && (
          <progress max={budget} value={Math.min(kcalIn, budget)} aria-label="Calories mangées sur le budget du jour" />
        )}
      </section>

      <section>
        <h2>Poids</h2>
        {todayWeight ? (
          <p>Poids du jour : {todayWeight.weight_kg} kg</p>
        ) : (
          <p>
            Pas de pesée aujourd'hui. <Link to={`/weight?date=${todayDate}`}>Me peser</Link>
          </p>
        )}
        {progress && latestWeight && (
          <p>
            {progress.direction === 'maintain'
              ? `Objectif : maintenir ${goalKg} kg (écart actuel : ${progress.remainingKg} kg).`
              : progress.remainingKg === 0
                ? `Objectif atteint (${goalKg} kg) !`
                : `Il te reste ${progress.remainingKg} kg pour atteindre ${goalKg} kg (${progress.percent} % du chemin).`}
          </p>
        )}
      </section>

      <section>
        <h2>Régularité</h2>
        <p>
          Série en cours : {streak} jour{streak > 1 ? 's' : ''} · Meilleure série : {best} jour{best > 1 ? 's' : ''}
        </p>
      </section>

      <section>
        <h2>Ajouter</h2>
        <div className="row">
          <Link to={`/meals/new?date=${todayDate}`}>+ Repas</Link>
          <Link to={`/workouts/new?date=${todayDate}`}>+ Séance</Link>
          <Link to={`/weight?date=${todayDate}`}>+ Poids</Link>
        </div>
      </section>

      <section>
        <h2>Saisies du jour</h2>
        {!hasEntries && <p>Rien de noté pour l'instant.</p>}
        <ul>
          {meals.data.map((m) => (
            <li key={m.id}>
              <Link to={`/meals/${m.id}`}>
                {MEAL_TYPE_LABELS[m.meal_type]} · {m.name}
              </Link>{' '}
              — {m.calories} kcal
            </li>
          ))}
          {workouts.data.map((w) => (
            <li key={w.id}>
              <Link to={`/workouts/${w.id}`}>
                {ACTIVITIES[w.activity]?.label ?? w.activity} · {w.duration_min} min
              </Link>{' '}
              — {w.calories_burned} kcal dépensées
            </li>
          ))}
          {todayWeight && <li>Pesée · {todayWeight.weight_kg} kg</li>}
        </ul>
      </section>
    </>
  )
}
