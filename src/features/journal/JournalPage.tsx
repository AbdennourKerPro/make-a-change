import { Link, Navigate, useNavigate, useParams } from 'react-router'
import { useMealsByDate } from '@/api/meals'
import { useProfile } from '@/api/profile'
import { useWeighIns } from '@/api/weighIns'
import { useWorkoutsByDate } from '@/api/workouts'
import { EmptyState } from '@/components/EmptyState'
import { dailyBalance } from '@/lib/calc/balance'
import { groupMealsByType, sumBy } from '@/lib/calc/meals'
import { ACTIVITIES } from '@/lib/calc/met'
import { addDaysISO, formatFr, isValidISODate } from '@/lib/dates'
import { useToday } from '@/lib/useToday'
import { MEAL_TYPE_LABELS } from '@/features/meals/mealTypes'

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

  const failed = [meals, workouts, weighIns].find((q) => q.isError)
  const nav = (
    <nav aria-label="Changer de jour" className="row">
      <Link to={`/journal/${addDaysISO(date, -1)}`} aria-label="Jour précédent">
        ←
      </Link>
      <input
        type="date"
        aria-label="Choisir une date"
        value={date}
        max={todayDate}
        onChange={(e) => e.target.value && navigate(`/journal/${e.target.value}`)}
      />
      {date < todayDate ? (
        <Link to={`/journal/${addDaysISO(date, 1)}`} aria-label="Jour suivant">
          →
        </Link>
      ) : (
        <span aria-hidden="true">→</span>
      )}
    </nav>
  )

  if (failed) {
    return (
      <>
        <h1>Journal</h1>
        {nav}
        <p role="alert" className="error">
          Impossible de charger ce jour : {failed.error?.message}
        </p>
      </>
    )
  }
  if (meals.data === undefined || workouts.data === undefined || weighIns.data === undefined) {
    return (
      <>
        <h1>Journal</h1>
        {nav}
        <p>Chargement…</p>
      </>
    )
  }

  const kcalIn = sumBy(meals.data, (m) => m.calories)
  const kcalOut = sumBy(workouts.data, (w) => w.calories_burned)
  const balance = dailyBalance(kcalIn, kcalOut, profile.data?.daily_calorie_target ?? null)
  const weighIn = weighIns.data[0]
  const isEmpty = meals.data.length === 0 && workouts.data.length === 0 && !weighIn

  return (
    <>
      <h1>Journal</h1>
      {nav}
      <h2>{formatFr(date, 'EEEE d MMMM yyyy')}</h2>

      {isEmpty ? (
        <EmptyState title="Rien de noté ce jour-là" description="Ajoute un repas, une séance ou une pesée.">
          <div className="row">
            <Link to={`/meals/new?date=${date}`}>+ Repas</Link>
            <Link to={`/workouts/new?date=${date}`}>+ Séance</Link>
            <Link to={`/weight?date=${date}`}>+ Poids</Link>
          </div>
        </EmptyState>
      ) : (
        <>
          <p>
            Mangées : <strong>{kcalIn} kcal</strong> · Dépensées : <strong>{kcalOut} kcal</strong>
            {balance.remaining !== null && (
              <>
                {' '}
                · {balance.remaining >= 0 ? 'Restantes' : 'Dépassement'} :{' '}
                <strong>{Math.abs(balance.remaining)} kcal</strong>
              </>
            )}
          </p>

          {groupMealsByType(meals.data).map((group) => (
            <section key={group.type}>
              <h3>
                {MEAL_TYPE_LABELS[group.type]}
                {group.meals.length > 0 && ` · ${group.kcal} kcal`}{' '}
                <Link
                  to={`/meals/new?date=${date}&type=${group.type}`}
                  aria-label={`Ajouter : ${MEAL_TYPE_LABELS[group.type]}`}
                >
                  +
                </Link>
              </h3>
              <ul>
                {group.meals.map((m) => (
                  <li key={m.id}>
                    <Link to={`/meals/${m.id}`}>{m.name}</Link> — {m.calories} kcal
                  </li>
                ))}
              </ul>
            </section>
          ))}

          <section>
            <h3>
              Séances{' '}
              <Link to={`/workouts/new?date=${date}`} aria-label="Ajouter une séance">
                +
              </Link>
            </h3>
            <ul>
              {workouts.data.map((w) => (
                <li key={w.id}>
                  <Link to={`/workouts/${w.id}`}>
                    {ACTIVITIES[w.activity]?.label ?? w.activity} · {w.duration_min} min
                  </Link>{' '}
                  — {w.calories_burned} kcal dépensées
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h3>Poids</h3>
            {weighIn ? (
              <p>
                <Link to={`/weight?date=${date}`}>{weighIn.weight_kg} kg</Link>
                {weighIn.note && <em> — {weighIn.note}</em>}
              </p>
            ) : (
              <p>
                <Link to={`/weight?date=${date}`}>+ Ajouter une pesée</Link>
              </p>
            )}
          </section>
        </>
      )}
    </>
  )
}
