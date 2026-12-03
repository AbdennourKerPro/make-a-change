import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState, type FormEvent } from 'react'
import { useForm, useWatch, type DefaultValues, type Resolver } from 'react-hook-form'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import { useProfile } from '@/api/profile'
import { useLatestWeighIn } from '@/api/weighIns'
import { useCreateWorkout, useDeleteWorkout, useUpdateWorkout, useWorkout } from '@/api/workouts'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { EmptyState } from '@/components/EmptyState'
import { Field } from '@/components/Field'
import { NumberInput } from '@/components/NumberInput'
import { ACTIVITIES, estimateCaloriesOrNull } from '@/lib/calc/met'
import { isValidISODate, today } from '@/lib/dates'
import type { Workout } from '@/types/database'
import { workoutSchema, type WorkoutFormValues } from './workoutSchema'

const errorMessage = (err: unknown) => (err instanceof Error ? err.message : "L'enregistrement a échoué. Réessaie.")

export default function WorkoutFormPage() {
  const { id } = useParams<{ id: string }>()
  const [searchParams] = useSearchParams()
  const workout = useWorkout(id)
  // Lazy initialiser: "today" is read once, not on every render.
  const [fallbackDate] = useState(today)

  if (id) {
    if (workout.isPending) return <p>Chargement…</p>
    if (workout.isError) {
      return (
        <p role="alert" className="error">
          Impossible de charger cette séance : {workout.error.message}
        </p>
      )
    }
    if (!workout.data) {
      return (
        <EmptyState title="Séance introuvable" description="Elle a peut-être été supprimée.">
          <Link to="/journal">Retour au journal</Link>
        </EmptyState>
      )
    }
    return <WorkoutForm key={workout.data.id} workout={workout.data} initialDate={workout.data.entry_date} />
  }

  const dateParam = searchParams.get('date')
  const initialDate = dateParam && isValidISODate(dateParam) ? dateParam : fallbackDate
  return <WorkoutForm initialDate={initialDate} />
}

type WorkoutFormProps = { workout?: Workout; initialDate: string }

function WorkoutForm({ workout, initialDate }: WorkoutFormProps) {
  const navigate = useNavigate()
  const createWorkout = useCreateWorkout()
  const updateWorkout = useUpdateWorkout()
  const deleteWorkout = useDeleteWorkout()
  const profile = useProfile()
  const latestWeight = useLatestWeighIn()
  const [error, setError] = useState<string | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)
  // Calories follow the estimate until the user types a value; an existing workout keeps its stored value.
  const [caloriesManual, setCaloriesManual] = useState(!!workout)

  const defaultValues: DefaultValues<WorkoutFormValues> = workout
    ? {
        entry_date: workout.entry_date,
        activity: workout.activity,
        duration_min: workout.duration_min,
        calories_burned: workout.calories_burned,
        notes: workout.notes ?? '',
      }
    : { entry_date: initialDate, activity: 'walking', notes: '' }

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<WorkoutFormValues>({
    resolver: zodResolver(workoutSchema) as Resolver<WorkoutFormValues>,
    defaultValues,
  })

  const activity = useWatch({ control, name: 'activity' })
  const duration = useWatch({ control, name: 'duration_min' })
  const weightKg = latestWeight.data?.weight_kg ?? profile.data?.start_weight_kg ?? null
  const estimate = estimateCaloriesOrNull(activity, duration, weightKg)

  useEffect(() => {
    if (!caloriesManual && estimate !== null) {
      setValue('calories_burned', estimate, { shouldValidate: true })
    }
  }, [caloriesManual, estimate, setValue])

  async function submit(v: WorkoutFormValues) {
    setError(null)
    const payload = {
      entry_date: v.entry_date,
      activity: v.activity,
      duration_min: v.duration_min,
      calories_burned: v.calories_burned,
      notes: v.notes?.trim() || null,
    }
    try {
      if (workout) await updateWorkout.mutateAsync({ id: workout.id, patch: payload })
      else await createWorkout.mutateAsync(payload)
      navigate(`/journal/${payload.entry_date}`)
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  async function onDelete() {
    if (!workout) return
    try {
      await deleteWorkout.mutateAsync(workout.id)
      navigate(`/journal/${workout.entry_date}`, { replace: true })
    } catch (err) {
      setConfirmOpen(false)
      setError(errorMessage(err))
    }
  }

  const showEstimateHint = !caloriesManual && estimate !== null
  const canReapplyEstimate = caloriesManual && estimate !== null

  return (
    <>
      <h1>{workout ? 'Modifier la séance' : 'Nouvelle séance'}</h1>

      <form onSubmit={(e: FormEvent<HTMLFormElement>) => void handleSubmit(submit)(e)} noValidate>
        <Field label="Date" error={errors.entry_date?.message}>
          <input type="date" {...register('entry_date')} />
        </Field>

        <Field label="Activité" error={errors.activity?.message}>
          <select {...register('activity')}>
            {Object.entries(ACTIVITIES).map(([key, a]) => (
              <option key={key} value={key}>
                {a.label}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Durée (minutes)" error={errors.duration_min?.message}>
          <NumberInput {...register('duration_min', { valueAsNumber: true })} />
        </Field>

        <Field
          label="Calories dépensées (kcal)"
          error={errors.calories_burned?.message}
          hint={
            showEstimateHint
              ? 'Estimation à partir de ton poids : modifie la valeur si tu connais le chiffre réel.'
              : weightKg === null
                ? 'Aucun poids connu : saisis les calories à la main.'
                : undefined
          }
        >
          <NumberInput
            {...register('calories_burned', { valueAsNumber: true, onChange: () => setCaloriesManual(true) })}
          />
        </Field>
        {canReapplyEstimate && (
          <p>
            <button
              type="button"
              onClick={() => {
                setCaloriesManual(false)
                setValue('calories_burned', estimate, { shouldValidate: true })
              }}
            >
              Utiliser l'estimation ({estimate} kcal)
            </button>
          </p>
        )}

        <Field label="Notes (facultatif)" error={errors.notes?.message}>
          <textarea rows={2} {...register('notes')} />
        </Field>

        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}

        <div className="row">
          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Enregistrement…' : 'Enregistrer'}
          </button>
          <button type="button" onClick={() => navigate(-1)} disabled={isSubmitting}>
            Annuler
          </button>
          {workout && (
            <button type="button" className="danger" onClick={() => setConfirmOpen(true)} disabled={isSubmitting}>
              Supprimer
            </button>
          )}
        </div>
      </form>

      <ConfirmDialog
        open={confirmOpen}
        title="Supprimer cette séance ?"
        message="Cette action est définitive."
        confirmLabel="Supprimer"
        onConfirm={onDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  )
}
