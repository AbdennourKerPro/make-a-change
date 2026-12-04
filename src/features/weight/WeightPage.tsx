import { zodResolver } from '@hookform/resolvers/zod'
import { Check, Trash } from 'lucide-react'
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
import { formatKg, formatKgDelta } from '@/lib/format'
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

  if (weighIns.isPending) return <p className="loading">Chargement…</p>
  if (weighIns.isError) {
    return (
      <p role="alert" className="alert">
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

      <section className="plate" aria-labelledby="trend-title">
        <h2 id="trend-title" className="section-title">
          30 derniers jours
        </h2>
        <div className="chart">
          <WeightChart data={recentTrend(points, 30, todayDate)} goalKg={profile.data?.goal_weight_kg} />
        </div>
      </section>

      <section className="stack" aria-labelledby="history-title">
        <h2 id="history-title" className="section-title">
          Historique
        </h2>
        {history.length === 0 ? (
          <EmptyState title="Aucune pesée" description="Monte sur la balance, note le chiffre ci-dessus." />
        ) : (
          <WeightHistory rows={history} byDate={byDate} />
        )}
      </section>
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
    <form className="form plate" onSubmit={(e: FormEvent<HTMLFormElement>) => void handleSubmit(submit)(e)} noValidate>
      <div className="field-input-big">
        <Field label="Poids (kg)" error={errors.weight_kg?.message}>
          <NumberInput {...register('weight_kg', { valueAsNumber: true })} />
        </Field>
      </div>
      <div className="field-grid">
        <Field
          label="Date"
          error={errors.entry_date?.message}
          hint={willReplace ? 'Déjà une pesée ce jour-là : elle sera remplacée.' : undefined}
        >
          <input type="date" {...register('entry_date')} />
        </Field>
        <Field label="Note" error={errors.note?.message}>
          <input type="text" autoComplete="off" {...register('note')} />
        </Field>
      </div>
      {error && (
        <p role="alert" className="alert">
          {error}
        </p>
      )}
      {saved && (
        <p role="status" className="status">
          <Check size={18} aria-hidden /> Pesée enregistrée.
        </p>
      )}
      <button type="submit" className="btn-primary btn-block" disabled={isSubmitting}>
        {isSubmitting ? 'Enregistrement…' : willReplace ? 'Remplacer la pesée' : 'Enregistrer la pesée'}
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
      <ul className="rows">
        {rows.map((r) => {
          const row = byDate.get(r.date)
          return (
            <li key={r.date} className="row-item">
              <span className="row-main">
                <span className="row-title">{formatFr(r.date, 'EEE d MMM yyyy')}</span>
                {row?.note && <span className="row-sub">{row.note}</span>}
              </span>
              {r.delta !== null && r.delta !== 0 && (
                <span className={`row-sub ${r.delta < 0 ? 'delta-down' : 'delta-up'}`}>{formatKgDelta(r.delta)}</span>
              )}
              <span className="row-value">{formatKg(r.value)} kg</span>
              {row && (
                <button
                  type="button"
                  className="btn-ghost btn-icon"
                  aria-label={`Supprimer la pesée du ${formatFr(r.date, 'd MMMM')}`}
                  onClick={() => setToDelete(row)}
                >
                  <Trash size={18} aria-hidden />
                </button>
              )}
            </li>
          )
        })}
      </ul>
      {error && (
        <p role="alert" className="alert">
          {error}
        </p>
      )}
      <ConfirmDialog
        open={toDelete !== null}
        title="Supprimer cette pesée ?"
        message={
          toDelete
            ? `Pesée du ${formatFr(toDelete.entry_date, 'd MMMM yyyy')} (${formatKg(toDelete.weight_kg)} kg).`
            : undefined
        }
        confirmLabel="Supprimer"
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  )
}
