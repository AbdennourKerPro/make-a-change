import { zodResolver } from '@hookform/resolvers/zod'
import { ChevronDown, Trash } from 'lucide-react'
import { useRef, useState, type FormEvent } from 'react'
import { useForm, type DefaultValues, type Resolver } from 'react-hook-form'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import { useMealTemplates, useCreateTemplate } from '@/api/mealTemplates'
import { useCreateMeal, useDeleteMeal, useMeal, useUpdateMeal } from '@/api/meals'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { EmptyState } from '@/components/EmptyState'
import { Field } from '@/components/Field'
import { NumberInput } from '@/components/NumberInput'
import { defaultMealType } from '@/lib/calc/mealType'
import { isValidISODate, today } from '@/lib/dates'
import { formatInt } from '@/lib/format'
import type { Meal, MealTemplate, MealType } from '@/types/database'
import { isMealType, MEAL_TYPE_LABELS, MEAL_TYPES } from './mealTypes'
import { mealSchema, type MealFormValues } from './mealSchema'

/** Empty optional number inputs become `undefined` instead of NaN. */
const optionalNumber = (v: unknown) => (v === '' || v === null || v === undefined ? undefined : Number(v))

const errorMessage = (err: unknown) => (err instanceof Error ? err.message : "L'enregistrement a échoué. Réessaie.")

export default function MealFormPage() {
  const { id } = useParams<{ id: string }>()
  const [searchParams] = useSearchParams()
  const meal = useMeal(id)
  // Lazy initialisers: "now" is read once, not on every render.
  const [fallbackDate] = useState(today)
  const [fallbackType] = useState(() => defaultMealType(new Date().getHours()))

  if (id) {
    if (meal.isPending) return <p className="loading">Chargement…</p>
    if (meal.isError)
      return (
        <p role="alert" className="error">
          Impossible de charger ce repas : {meal.error.message}
        </p>
      )
    if (!meal.data) {
      return (
        <EmptyState title="Repas introuvable" description="Il a peut-être été supprimé.">
          <Link to="/journal" className="btn">
            Retour au journal
          </Link>
        </EmptyState>
      )
    }
    return (
      <MealForm
        key={meal.data.id}
        meal={meal.data}
        initialDate={meal.data.entry_date}
        initialType={meal.data.meal_type}
      />
    )
  }

  const dateParam = searchParams.get('date')
  const typeParam = searchParams.get('type')
  const initialDate = dateParam && isValidISODate(dateParam) ? dateParam : fallbackDate
  const initialType: MealType = isMealType(typeParam) ? typeParam : fallbackType
  return <MealForm initialDate={initialDate} initialType={initialType} />
}

type MealFormProps = { meal?: Meal; initialDate: string; initialType: MealType }

function MealForm({ meal, initialDate, initialType }: MealFormProps) {
  const navigate = useNavigate()
  const templates = useMealTemplates()
  const createMeal = useCreateMeal()
  const updateMeal = useUpdateMeal()
  const deleteMeal = useDeleteMeal()
  const createTemplate = useCreateTemplate()
  const [error, setError] = useState<string | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)
  // After the meal is created but the favourite fails, a retry must update, not create a duplicate.
  const savedId = useRef<string | null>(meal?.id ?? null)

  const defaultValues: DefaultValues<MealFormValues> = meal
    ? {
        entry_date: meal.entry_date,
        meal_type: meal.meal_type,
        name: meal.name,
        calories: meal.calories,
        protein_g: meal.protein_g ?? undefined,
        carbs_g: meal.carbs_g ?? undefined,
        fat_g: meal.fat_g ?? undefined,
        notes: meal.notes ?? '',
      }
    : { entry_date: initialDate, meal_type: initialType, name: '', notes: '' }

  const {
    register,
    handleSubmit,
    reset,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<MealFormValues>({
    resolver: zodResolver(mealSchema) as Resolver<MealFormValues>,
    defaultValues,
  })

  function applyTemplate(t: MealTemplate) {
    reset({
      ...getValues(),
      name: t.name,
      calories: t.calories,
      protein_g: t.protein_g ?? undefined,
      carbs_g: t.carbs_g ?? undefined,
      fat_g: t.fat_g ?? undefined,
      ...(t.meal_type ? { meal_type: t.meal_type } : {}),
    })
  }

  async function submit(v: MealFormValues) {
    setError(null)
    const payload = {
      entry_date: v.entry_date,
      meal_type: v.meal_type,
      name: v.name.trim(),
      calories: v.calories,
      protein_g: v.protein_g ?? null,
      carbs_g: v.carbs_g ?? null,
      fat_g: v.fat_g ?? null,
      notes: v.notes?.trim() || null,
    }
    try {
      if (savedId.current) {
        await updateMeal.mutateAsync({ id: savedId.current, patch: payload })
      } else {
        savedId.current = (await createMeal.mutateAsync(payload)).id
      }
      if (v.save_as_template) {
        await createTemplate.mutateAsync({
          name: payload.name,
          meal_type: payload.meal_type,
          calories: payload.calories,
          protein_g: payload.protein_g,
          carbs_g: payload.carbs_g,
          fat_g: payload.fat_g,
        })
      }
      navigate(`/journal/${payload.entry_date}`)
    } catch (err) {
      setError(
        savedId.current ? `Le repas est enregistré, mais une étape a échoué : ${errorMessage(err)}` : errorMessage(err),
      )
    }
  }

  async function onDelete() {
    if (!meal) return
    try {
      await deleteMeal.mutateAsync(meal.id)
      navigate(`/journal/${meal.entry_date}`, { replace: true })
    } catch (err) {
      setConfirmOpen(false)
      setError(errorMessage(err))
    }
  }

  const hasMacros = meal ? meal.protein_g !== null || meal.carbs_g !== null || meal.fat_g !== null : false

  return (
    <>
      <h1>{meal ? 'Modifier le repas' : 'Nouveau repas'}</h1>

      {!meal && templates.data && templates.data.length > 0 && (
        <section aria-labelledby="favs-title" className="stack">
          <h2 id="favs-title" className="section-title">
            Favoris
          </h2>
          <div className="chips">
            {templates.data.map((t) => (
              <button key={t.id} type="button" onClick={() => applyTemplate(t)}>
                {t.name}
                <span className="chip-sub">{formatInt(t.calories)} kcal</span>
              </button>
            ))}
          </div>
        </section>
      )}

      <form className="form" onSubmit={(e: FormEvent<HTMLFormElement>) => void handleSubmit(submit)(e)} noValidate>
        <Field label="Nom" error={errors.name?.message}>
          <input type="text" autoComplete="off" placeholder="Ex. Poulet riz brocolis" {...register('name')} />
        </Field>

        <div className="field-input-big">
          <Field label="Calories (kcal)" error={errors.calories?.message}>
            <NumberInput inputMode="numeric" {...register('calories', { valueAsNumber: true })} />
          </Field>
        </div>

        <div className="field-grid">
          <Field label="Type" error={errors.meal_type?.message}>
            <select {...register('meal_type')}>
              {MEAL_TYPES.map((t) => (
                <option key={t} value={t}>
                  {MEAL_TYPE_LABELS[t]}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Date" error={errors.entry_date?.message}>
            <input type="date" {...register('entry_date')} />
          </Field>
        </div>

        <details className="disclosure" open={hasMacros}>
          <summary>
            Macronutriments
            <ChevronDown size={18} aria-hidden />
          </summary>
          <div className="field-grid">
            <Field label="Protéines (g)" error={errors.protein_g?.message}>
              <NumberInput {...register('protein_g', { setValueAs: optionalNumber })} />
            </Field>
            <Field label="Glucides (g)" error={errors.carbs_g?.message}>
              <NumberInput {...register('carbs_g', { setValueAs: optionalNumber })} />
            </Field>
            <Field label="Lipides (g)" error={errors.fat_g?.message}>
              <NumberInput {...register('fat_g', { setValueAs: optionalNumber })} />
            </Field>
          </div>
        </details>

        <Field label="Notes" error={errors.notes?.message}>
          <textarea rows={2} {...register('notes')} />
        </Field>

        <label className="check">
          <input type="checkbox" {...register('save_as_template')} />
          Enregistrer comme favori
        </label>

        {error && (
          <p role="alert" className="alert">
            {error}
          </p>
        )}

        <div className="actions">
          <button type="submit" className="btn-primary btn-block" disabled={isSubmitting}>
            {isSubmitting ? 'Enregistrement…' : 'Enregistrer'}
          </button>
          <div className="actions-row">
            <button type="button" className="btn-ghost" onClick={() => navigate(-1)} disabled={isSubmitting}>
              Annuler
            </button>
            {meal && (
              <button type="button" className="danger" onClick={() => setConfirmOpen(true)} disabled={isSubmitting}>
                <Trash size={18} aria-hidden />
                Supprimer
              </button>
            )}
          </div>
        </div>
      </form>

      <ConfirmDialog
        open={confirmOpen}
        title="Supprimer ce repas ?"
        message="Cette action est définitive."
        confirmLabel="Supprimer"
        onConfirm={onDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  )
}
