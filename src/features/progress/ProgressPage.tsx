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
import { formatInt, formatKg, formatKgDelta } from '@/lib/format'
import { useToday } from '@/lib/useToday'

const PERIODS = [30, 90, 365] as const
type Period = (typeof PERIODS)[number]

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
      <p role="alert" className="alert">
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
    return <p className="loading">Chargement…</p>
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
      <div className="page-head">
        <h1>Progrès</h1>
      </div>

      <div className="segmented" role="group" aria-label="Période des graphiques">
        {PERIODS.map((p) => (
          <button key={p} type="button" aria-pressed={period === p} onClick={() => setPeriod(p)}>
            {p} jours
          </button>
        ))}
      </div>

      <section className="plate" aria-labelledby="goal-title">
        <h2 id="goal-title" className="section-title">
          Objectif
        </h2>
        {progress && latest && goalKg !== null && startKg !== null ? (
          <>
            <dl className="figures">
              <div>
                <dt>Départ</dt>
                <dd>{formatKg(startKg)} kg</dd>
              </div>
              <div>
                <dt>Actuel</dt>
                <dd>{formatKg(latest.weight_kg)} kg</dd>
              </div>
              <div>
                <dt>Objectif</dt>
                <dd>{formatKg(goalKg)} kg</dd>
              </div>
            </dl>
            <progress
              className="meter"
              max={100}
              value={progress.percent}
              aria-label={`${progress.percent} % du chemin vers l'objectif`}
            />
            <p className="lead">
              {progress.direction === 'maintain'
                ? `Maintien à ${formatKg(goalKg)} kg.`
                : progress.remainingKg === 0
                  ? 'Objectif atteint. Fixe le suivant dans les réglages.'
                  : `${formatInt(progress.percent)} % du chemin. Encore ${formatKg(progress.remainingKg)} kg.`}
            </p>
          </>
        ) : (
          <p className="lead">Une pesée suffit pour suivre l’objectif.</p>
        )}
      </section>

      <section className="plate" aria-labelledby="weight-title">
        <h2 id="weight-title" className="section-title">
          Poids · moyenne 7 jours
        </h2>
        <div className="chart">
          <WeightChart data={recentTrend(points, period, todayDate)} goalKg={goalKg} />
        </div>
      </section>

      <section className="plate" aria-labelledby="kcal-title">
        <h2 id="kcal-title" className="section-title">
          Calories par jour
        </h2>
        <div className="chart">
          <CalorieChart data={fillDailySeries(summary.data, from, todayDate)} targetKcal={target} />
        </div>
      </section>

      <section className="plate" aria-labelledby="week-title">
        <h2 id="week-title" className="section-title">
          Semaine
        </h2>
        <table className="table">
          <thead>
            <tr>
              <th scope="col">
                <span className="sr-only">Mesure</span>
              </th>
              <th scope="col">Depuis lun. {formatFr(weeks.current.start, 'd')}</th>
              <th scope="col">Sem. préc.</th>
            </tr>
          </thead>
          <tbody>
            <WeekRow
              label="Calories / jour"
              a={weeks.current}
              b={weeks.previous}
              pick={(w) => (w.avgKcalIn === null ? '—' : formatInt(w.avgKcalIn))}
            />
            <WeekRow label="Séances" a={weeks.current} b={weeks.previous} pick={(w) => String(w.workoutsCount)} />
            <WeekRow label="Minutes de sport" a={weeks.current} b={weeks.previous} pick={(w) => String(w.workoutMin)} />
            <WeekRow
              label="Tendance poids"
              a={weeks.current}
              b={weeks.previous}
              pick={(w) => (w.weightTrendChange === null ? '—' : `${formatKgDelta(w.weightTrendChange)} kg`)}
            />
          </tbody>
        </table>
      </section>

      <section className="stack" aria-labelledby="milestones-title">
        <h2 id="milestones-title" className="section-title">
          Jalons
        </h2>
        <ul className="milestones">
          {milestones.map((m) => (
            <li key={m.id} className="milestone" data-achieved={m.achieved}>
              <span className="lamp" aria-hidden="true" />
              <span className="milestone-label">
                {m.label}
                <span className="milestone-date">
                  {m.achievedOn ? formatFr(m.achievedOn, 'd MMM yyyy') : m.achieved ? 'Validé' : 'À aller chercher'}
                </span>
              </span>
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
