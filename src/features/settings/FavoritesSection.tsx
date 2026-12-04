import { Star, Trash } from 'lucide-react'
import { useState } from 'react'
import { useDeleteTemplate, useMealTemplates } from '@/api/mealTemplates'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { formatInt } from '@/lib/format'
import type { MealTemplate } from '@/types/database'

export function FavoritesSection() {
  const templates = useMealTemplates()
  const deleteTemplate = useDeleteTemplate()
  const [toDelete, setToDelete] = useState<MealTemplate | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function confirmDelete() {
    if (!toDelete) return
    setError(null)
    try {
      await deleteTemplate.mutateAsync(toDelete.id)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'La suppression a échoué.')
    } finally {
      setToDelete(null)
    }
  }

  return (
    <section className="stack" aria-labelledby="favourites-title">
      <h2 id="favourites-title" className="section-title">
        Favoris
      </h2>
      {templates.isPending && <p className="loading">Chargement…</p>}
      {templates.isError && (
        <p role="alert" className="alert">
          Impossible de charger les favoris : {templates.error.message}
        </p>
      )}
      {templates.data && templates.data.length === 0 && (
        <p className="lead">Aucun favori. Coche « Enregistrer comme favori » en notant un repas récurrent.</p>
      )}
      {templates.data && templates.data.length > 0 && (
        <ul className="rows">
          {templates.data.map((t) => (
            <li key={t.id} className="row-item">
              <Star size={18} aria-hidden className="row-icon" />
              <span className="row-main">
                <span className="row-title">{t.name}</span>
              </span>
              <span className="row-value">{formatInt(t.calories)} kcal</span>
              <button
                type="button"
                className="btn-ghost btn-icon"
                aria-label={`Supprimer le favori ${t.name}`}
                onClick={() => setToDelete(t)}
              >
                <Trash size={18} aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
      {error && (
        <p role="alert" className="alert">
          {error}
        </p>
      )}
      <ConfirmDialog
        open={toDelete !== null}
        title="Supprimer ce favori ?"
        message={
          toDelete
            ? `« ${toDelete.name} » sera retiré de tes favoris. Les repas déjà saisis ne changent pas.`
            : undefined
        }
        confirmLabel="Supprimer"
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </section>
  )
}
