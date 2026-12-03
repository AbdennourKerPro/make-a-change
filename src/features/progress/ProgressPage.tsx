import { useState } from 'react'
import { useActiveDates, useDailySummary } from '@/api/summary'
import { useProfile } from '@/api/profile'
import { useWeighIns } from '@/api/weighIns'
import { useWorkoutsCount, useWorkoutsInRange } from '@/api/workouts'
import { CalorieChart } from '@/components/CalorieChart'
import { WeightChart } from '@/components/WeightChart'
import { computeMilestones } from '@/lib/calc/milestones'
import { goalProgress } from '@/lib/calc/progress'
import { fillDailySeries } from '@/lib/calc/series'
import { recentTrend } from '@/lib/calc/trend'
import { weeklySummary, type WeekStats } from '@/lib/calc/weekly'
import { addDaysISO, formatFr, startOfWeekISO } from '@/lib/dates'
import { useToday } from '@/lib/useToday'

const PERIODS = [30, 90, 365] as const
type Period = (typeof PERIODS)[number]

const signed = (n: number) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(n)}`

export default function ProgressPage() {
  const todayDate = useToday()
  const [period, setPeriod] = useState<Period>(30)
  const from = addDaysISO(todayDate, -(period - 1))
  const weeksFrom = addDaysISO(startOfWeekISO(todayDate), -7)

  const profile = useProfile()
  const weighIns = useWeighIns()
  const summary = useDailySummary(from, todayDate)
  const weekWorkouts = useWorkoutsInRange(weeksFrom, todayDate)
  const activeDates = useActiveDates()
  const workoutsCount = useWorkoutsCount()

  const failed = [profile, weighIns, summary, weekWorkouts, activeDates, workoutsCount].find((q) => q.isError)
  if (failed) {
    return (
      <p role="alert" className="error">
        Impossible de charger tes données : {failed.error?.message}
      </p>
    )
  }
  if (
    profile.data === undefined ||
    weighIns.data === undefined ||
    summary.data === undefined ||
    weekWorkouts.data === undefined ||
    activeDates.data === undefined ||
    workoutsCount.data === undefined
  ) {
    return <p>Chargement…</p>
  }

  const { start_weight_kg: startKg, goal_weight_kg: goalKg, daily_calorie_target: target } = profile.data
  const points = weighIns.data.map((w) => ({ date: w.entry_date, value: w.weight_kg }))
  const latest = weighIns.data[weighIns.data.length - 1]
  const progress =
    startKg !== null && goalKg !== null && latest ? goalProgress(startKg, latest.weight_kg, goalKg) : null
  const weeks = weeklySummary({
    summary: summary.data,
    workouts: weekWorkouts.data,
    weighIns: points,
    today: todayDate,
  })
  const milestones = computeMilestones({
    activeDates: activeDates.data,
    weighIns: points,
    workoutsCount: workoutsCount.data,
    startKg,
    goalKg,
    today: todayDate,
  })

  return (
    <>
      <h1>Progression</h1>

      <div className="row" role="group" aria-label="Période">
        {PERIODS.map((p) => (
          <button key={p} type="button" aria-pressed={period === p} onClick={() => setPeriod(p)}>
            {p} jours
          </button>
        ))}
      </div>

      <section>
        <h2>Objectif</h2>
        {progress && latest ? (
          <>
            <progress max={100} value={progress.percent} aria-label="Avancement vers l'objectif" />
            <p>
              {progress.direction === 'maintain'
                ? `Maintien à ${goalKg} kg`
                : `${progress.percent} % du chemin de ${startKg} kg vers ${goalKg} kg`}{' '}
              · Poids actuel : {latest.weight_kg} kg
              {progress.remainingKg > 0 && ` · Reste ${progress.remainingKg} kg`}
            </p>
          </>
        ) : (
          <p>Ajoute une pesée pour suivre ta progression vers l'objectif.</p>
        )}
      </section>

      <section>
        <h2>Poids</h2>
        <WeightChart data={recentTrend(points, period, todayDate)} goalKg={goalKg} />
      </section>

      <section>
        <h2>Calories</h2>
        <CalorieChart data={fillDailySeries(summary.data, from, todayDate)} targetKcal={target} />
      </section>

      <section>
        <h2>Cette semaine</h2>
        <table>
          <thead>
            <tr>
              <th scope="col"></th>
              <th scope="col">Cette semaine</th>
              <th scope="col">Semaine précédente</th>
            </tr>
          </thead>
          <tbody>
            <WeekRow
              label="Calories mangées par jour"
              a={weeks.current}
              b={weeks.previous}
              pick={(w) => (w.avgKcalIn === null ? '—' : `${w.avgKcalIn} kcal`)}
            />
            <WeekRow label="Séances" a={weeks.current} b={weeks.previous} pick={(w) => String(w.workoutsCount)} />
            <WeekRow
              label="Minutes de sport"
              a={weeks.current}
              b={weeks.previous}
              pick={(w) => `${w.workoutMin} min`}
            />
            <WeekRow
              label="Tendance du poids"
              a={weeks.current}
              b={weeks.previous}
              pick={(w) => (w.weightTrendChange === null ? '—' : `${signed(w.weightTrendChange)} kg`)}
            />
          </tbody>
        </table>
        <p>
          Du {formatFr(weeks.current.start, 'd MMM')} à aujourd'hui, contre {formatFr(weeks.previous.start, 'd MMM')} –{' '}
          {formatFr(weeks.previous.end, 'd MMM')}.
        </p>
      </section>

      <section>
        <h2>Jalons</h2>
        <ul>
          {milestones.map((m) => (
            <li key={m.id} style={m.achieved ? undefined : { color: 'var(--color-muted)' }}>
              {m.achieved ? '✓' : '○'} {m.label}
              {m.achievedOn && ` — ${formatFr(m.achievedOn, 'd MMM yyyy')}`}
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}

function WeekRow({ label, a, b, pick }: { label: string; a: WeekStats; b: WeekStats; pick: (w: WeekStats) => string }) {
  return (
    <tr>
      <th scope="row">{label}</th>
      <td>{pick(a)}</td>
      <td>{pick(b)}</td>
    </tr>
  )
}
