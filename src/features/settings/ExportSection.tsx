import { Download } from 'lucide-react'
import { useState } from 'react'
import { fetchAllMeals, fetchAllWeighIns, fetchAllWorkouts } from '@/api/export'
import { CSV_BOM, toCsv } from '@/lib/csv'
import { today } from '@/lib/dates'

type ExportKey = 'meals' | 'workouts' | 'weigh_ins'

const EXPORTS: { key: ExportKey; label: string; run: () => Promise<string> }[] = [
  {
    key: 'meals',
    label: 'Repas',
    run: async () =>
      toCsv(await fetchAllMeals(), [
        'entry_date',
        'meal_type',
        'name',
        'calories',
        'protein_g',
        'carbs_g',
        'fat_g',
        'notes',
      ]),
  },
  {
    key: 'workouts',
    label: 'Séances',
    run: async () =>
      toCsv(await fetchAllWorkouts(), ['entry_date', 'activity', 'duration_min', 'calories_burned', 'notes']),
  },
  {
    key: 'weigh_ins',
    label: 'Pesées',
    run: async () => toCsv(await fetchAllWeighIns(), ['entry_date', 'weight_kg', 'note']),
  },
]

function download(filename: string, csv: string) {
  const url = URL.createObjectURL(new Blob([CSV_BOM, csv], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

export function ExportSection() {
  const [busy, setBusy] = useState<ExportKey | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function exportOne(item: (typeof EXPORTS)[number]) {
    setBusy(item.key)
    setError(null)
    try {
      download(`mac-${item.key}-${today()}.csv`, await item.run())
    } catch (err) {
      setError(err instanceof Error ? err.message : "L'export a échoué.")
    } finally {
      setBusy(null)
    }
  }

  return (
    <section className="stack" aria-labelledby="export-title">
      <h2 id="export-title" className="section-title">
        Exporter
      </h2>
      <p className="lead">Fichiers CSV (séparateur « ; ») pour Excel ou Google Sheets.</p>
      <div className="actions-row">
        {EXPORTS.map((item) => (
          <button key={item.key} type="button" onClick={() => exportOne(item)} disabled={busy !== null}>
            <Download size={18} aria-hidden />
            {busy === item.key ? 'Export…' : item.label}
          </button>
        ))}
      </div>
      {error && (
        <p role="alert" className="alert">
          {error}
        </p>
      )}
    </section>
  )
}
