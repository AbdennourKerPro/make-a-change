import { ChevronLeft, ChevronRight, Dumbbell, Plus, Scale } from 'lucide-react'
import { Link, Navigate, useNavigate, useParams } from 'react-router'
import { useMealsByDate } from '@/api/meals'
import { useProfile } from '@/api/profile'
import { useWeighIns } from '@/api/weighIns'
import { useWorkoutsByDate } from '@/api/workouts'
import { EmptyState } from '@/components/EmptyState'
import { RefereeLights } from '@/components/RefereeLights'
import { dailyBalance } from '@/lib/calc/balance'
import { groupMealsByType, sumBy } from '@/lib/calc/meals'
import { ACTIVITIES } from '@/lib/calc/met'
import { dayVerdict } from '@/lib/calc/verdict'
import { addDaysISO, formatFr, isValidISODate } from '@/lib/dates'
import { formatInt, formatKg } from '@/lib/format'
import { useToday } from '@/lib/useToday'
import { MEAL_TYPE_LABELS } from '@/features/meals/mealTypes'

const ICON = { size: 20, strokeWidth: 1.75, 'aria-hidden': true } as const

export default function JournalPage() {
  const { date: dateParam } = useParams<{ date: string }>()
  const todayDate = useToday()

  if (dateParam !== undefined && !isValidISODate(dateParam)) return <Navigate to="/journal" replace />
  return <JournalDay date={dateParam ?? todayDate} todayDate={todayDate} />
}

function JournalDay({ date, todayDate }: { date: string; todayDate: string }) {
  const navigate = useNavigate()
  const profile = useProfile()
  const meals = useMealsByDate(date)
  const workouts = useWorkoutsByDate(date)
  const weighIns = useWeighIns({ from: date, to: date })
  const isToday = date >= todayDate

  const failed = [meals, workouts, weighIns].find((q) => q.isError)
  const head = (
    <>
      <h1>{isToday ? "Aujourd'hui" : formatFr(date, 'EEEE d MMMM')}</h1>
      <nav aria-label="Changer de jour" className="day-nav">
        <Link to={`/journal/${addDaysISO(date, -1)}`} className="btn btn-icon" aria-label="Jour précédent">
          <ChevronLeft {...ICON} />
        </Link>
        <input
          type="date"
          aria-label="Choisir une date"
          value={date}
          max={todayDate}
          onChange={(e) => e.target.value && navigate(`/journal/${e.target.value}`)}
        />
        <Link
          to={`/journal/${addDaysISO(date, 1)}`}
          className="btn btn-icon"
          aria-label="Jour suivant"
          aria-disabled={isToday}
          tabIndex={isToday ? -1 : undefined}
        >
          <ChevronRight {...ICON} />
        </Link>
      </nav>
    </>
  )

  if (failed) {
    return (
      <>
        {head}
        <p role="alert" className="alert">
          Impossible de charger ce jour : {failed.error?.message}
        </p>
      </>
    )
  }
  if (meals.data === undefined || workouts.data === undefined || weighIns.data === undefined) {
    return (
      <>
        {head}
        <p className="loading">Chargement…</p>
      </>
    )
  }

  const target = profile.data?.daily_calorie_target ?? null
  const kcalIn = sumBy(meals.data, (m) => m.calories)
  const kcalOut = sumBy(workouts.data, (w) => w.calories_burned)
  const balance = dailyBalance(kcalIn, kcalOut, target)
  const weighIn = weighIns.data[0]
  const isEmpty = meals.data.length === 0 && workouts.data.length === 0 && !weighIn
  const verdict = dayVerdict({ kcalIn, kcalOut, target, workouts: workouts.data.length, weighedIn: !!weighIn })
  const over = balance.remaining !== null && balance.remaining < 0

  return (
    <>
      {head}

      {isEmpty ? (
        <EmptyState title="Rien de noté ce jour-là" description="Ce qui n’est pas noté ne compte pas.">
          <div className="row">
            <Link to={`/meals/new?date=${date}`} className="btn">
              Repas
            </Link>
            <Link to={`/workouts/new?date=${date}`} className="btn">
              Séance
            </Link>
            <Link to={`/weight?date=${date}`} className="btn">
              Pesée
            </Link>
          </div>
        </EmptyState>
      ) : (
        <>
          <section className="plate" aria-label="Bilan du jour">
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
                <dt>{over ? 'De trop' : 'Restantes'}</dt>
                <dd>{balance.remaining !== null ? formatInt(Math.abs(balance.remaining)) : '—'}</dd>
              </div>
            </dl>
            <RefereeLights verdict={verdict} compact />
          </section>

          {groupMealsByType(meals.data).map((group) => (
            <section key={group.type} className="stack" aria-labelledby={`meal-${group.type}`}>
              <div className="plate-head">
                <h2 id={`meal-${group.type}`} className="section-title">
                  {MEAL_TYPE_LABELS[group.type]}
                  {group.meals.length > 0 && ` · ${formatInt(group.kcal)} kcal`}
                </h2>
                <Link
                  to={`/meals/new?date=${date}&type=${group.type}`}
                  className="btn btn-ghost btn-icon"
                  aria-label={`Ajouter : ${MEAL_TYPE_LABELS[group.type]}`}
                >
                  <Plus {...ICON} />
                </Link>
              </div>
              {group.meals.length > 0 && (
                <ul className="rows">
                  {group.meals.map((m) => (
                    <li key={m.id}>
                      <Link to={`/meals/${m.id}`} className="row-link">
                        <span className="row-main">
                          <span className="row-title">{m.name}</span>
                          {m.notes && <span className="row-sub">{m.notes}</span>}
                        </span>
                        <span className="row-value">{formatInt(m.calories)} kcal</span>
                        <ChevronRight {...ICON} className="row-chevron" />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          <section className="stack" aria-labelledby="workouts-title">
            <div className="plate-head">
              <h2 id="workouts-title" className="section-title">
                Séances
              </h2>
              <Link
                to={`/workouts/new?date=${date}`}
                className="btn btn-ghost btn-icon"
                aria-label="Ajouter une séance"
              >
                <Plus {...ICON} />
              </Link>
            </div>
            {workouts.data.length > 0 && (
              <ul className="rows">
                {workouts.data.map((w) => (
                  <li key={w.id}>
                    <Link to={`/workouts/${w.id}`} className="row-link">
                      <Dumbbell {...ICON} className="row-icon" />
                      <span className="row-main">
                        <span className="row-title">{ACTIVITIES[w.activity]?.label ?? w.activity}</span>
                        <span className="row-sub">{w.duration_min} min</span>
                      </span>
                      <span className="row-value">{formatInt(w.calories_burned)} kcal</span>
                      <ChevronRight {...ICON} className="row-chevron" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="stack" aria-labelledby="weight-title">
            <h2 id="weight-title" className="section-title">
              Pesée
            </h2>
            <ul className="rows">
              <li>
                <Link to={`/weight?date=${date}`} className="row-link">
                  <Scale {...ICON} className="row-icon" />
                  <span className="row-main">
                    <span className="row-title">
                      {weighIn ? `${formatKg(weighIn.weight_kg)} kg` : 'Ajouter une pesée'}
                    </span>
                    {weighIn?.note && <span className="row-sub">{weighIn.note}</span>}
                  </span>
                  <ChevronRight {...ICON} className="row-chevron" />
                </Link>
              </li>
            </ul>
          </section>
        </>
      )}
    </>
  )
}
