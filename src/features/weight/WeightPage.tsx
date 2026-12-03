import { zodResolver } from '@hookform/resolvers/zod'
import { useState, type FormEvent } from 'react'
import { useForm, useWatch, type DefaultValues, type Resolver } from 'react-hook-form'
import { useSearchParams } from 'react-router'
import { z } from 'zod'
import { useDeleteWeighIn, useUpsertWeighIn, useWeighIns } from '@/api/weighIns'
import { useProfile } from '@/api/profile'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { EmptyState } from '@/components/EmptyState'
import { Field } from '@/components/Field'
import { NumberInput } from '@/components/NumberInput'
import { recentTrend, weightDeltas } from '@/lib/calc/trend'
import { formatFr, isValidISODate, today } from '@/lib/dates'
import { useToday } from '@/lib/useToday'
import type { WeighIn } from '@/types/database'
import { WeightChart } from '@/components/WeightChart'

const weighInSchema = z.object({
  entry_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date invalide'),
  weight_kg: z.number('Saisis un nombre').min(20, 'Entre 20 et 400 kg').max(400, 'Entre 20 et 400 kg'),
  note: z.string().max(200, '200 caractères maximum').optional(),
})
type WeighInFormValues = z.infer<typeof weighInSchema>

const errorMessage = (err: unknown) => (err instanceof Error ? err.message : "L'opération a échoué. Réessaie.")

export default function WeightPage() {
  const [searchParams] = useSearchParams()
  const weighIns = useWeighIns()
  const profile = useProfile()
  const todayDate = useToday()
  const [initialDate] = useState(() => {
    const d = searchParams.get('date')
    return d && isValidISODate(d) ? d : today()
  })

  if (weighIns.isPending) return <p>Chargement…</p>
  if (weighIns.isError) {
    return (
      <p role="alert" className="error">
        Impossible de charger les pesées : {weighIns.error.message}
      </p>
    )
  }

  const rows = weighIns.data
  const points = rows.map((w) => ({ date: w.entry_date, value: w.weight_kg }))
  const history = weightDeltas(points).reverse()
  const byDate = new Map(rows.map((w) => [w.entry_date, w]))

  return (
    <>
      <h1>Poids</h1>
      <WeightForm key={initialDate} initialDate={initialDate} existingDates={new Set(byDate.keys())} />

      <h2>30 derniers jours</h2>
      <WeightChart data={recentTrend(points, 30, todayDate)} goalKg={profile.data?.goal_weight_kg} />

      <h2>Historique</h2>
      {history.length === 0 ? (
        <EmptyState title="Aucune pesée" description="Saisis ton poids ci-dessus pour démarrer ta courbe." />
      ) : (
        <WeightHistory rows={history} byDate={byDate} />
      )}
    </>
  )
}

function WeightForm({ initialDate, existingDates }: { initialDate: string; existingDates: Set<string> }) {
  const upsert = useUpsertWeighIn()
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  const defaultValues: DefaultValues<WeighInFormValues> = { entry_date: initialDate, note: '' }
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<WeighInFormValues>({
    resolver: zodResolver(weighInSchema) as Resolver<WeighInFormValues>,
    defaultValues,
  })

  const date = useWatch({ control, name: 'entry_date' })
  const willReplace = existingDates.has(date)

  async function submit(v: WeighInFormValues) {
    setError(null)
    setSaved(false)
    try {
      await upsert.mutateAsync({ date: v.entry_date, weightKg: v.weight_kg, note: v.note?.trim() || null })
      setSaved(true)
      reset({ entry_date: v.entry_date, note: '' })
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  return (
    <form onSubmit={(e: FormEvent<HTMLFormElement>) => void handleSubmit(submit)(e)} noValidate>
      <Field
        label="Date"
        error={errors.entry_date?.message}
        hint={willReplace ? 'Une pesée existe déjà ce jour-là : elle sera remplacée.' : undefined}
      >
        <input type="date" {...register('entry_date')} />
      </Field>
      <Field label="Poids (kg)" error={errors.weight_kg?.message}>
        <NumberInput {...register('weight_kg', { valueAsNumber: true })} />
      </Field>
      <Field label="Note (facultatif)" error={errors.note?.message}>
        <input type="text" autoComplete="off" {...register('note')} />
      </Field>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      {saved && <p role="status">Enregistré ✓</p>}
      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Enregistrement…' : willReplace ? 'Remplacer la pesée' : 'Enregistrer'}
      </button>
    </form>
  )
}

function WeightHistory({
  rows,
  byDate,
}: {
  rows: { date: string; value: number; delta: number | null }[]
  byDate: Map<string, WeighIn>
}) {
  const deleteWeighIn = useDeleteWeighIn()
  const [toDelete, setToDelete] = useState<WeighIn | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function confirmDelete() {
    if (!toDelete) return
    setError(null)
    try {
      await deleteWeighIn.mutateAsync(toDelete.id)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setToDelete(null)
    }
  }

  return (
    <>
      <ul>
        {rows.map((r) => {
          const row = byDate.get(r.date)
          return (
            <li key={r.date}>
              {formatFr(r.date, 'EEE d MMM yyyy')} · <strong>{r.value} kg</strong>
              {r.delta !== null && r.delta !== 0 && (
                <span>
                  {' '}
                  ({r.delta > 0 ? '+' : '−'}
                  {Math.abs(r.delta)} kg)
                </span>
              )}
              {row?.note && <em> — {row.note}</em>}{' '}
              {row && (
                <button type="button" className="danger" onClick={() => setToDelete(row)}>
                  Supprimer
                </button>
              )}
            </li>
          )
        })}
      </ul>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      <ConfirmDialog
        open={toDelete !== null}
        title="Supprimer cette pesée ?"
        message={
          toDelete ? `Pesée du ${formatFr(toDelete.entry_date, 'd MMMM yyyy')} (${toDelete.weight_kg} kg).` : undefined
        }
        confirmLabel="Supprimer"
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  )
}
