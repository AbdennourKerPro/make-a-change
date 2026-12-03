import { useState } from 'react'
import { useDeleteTemplate, useMealTemplates } from '@/api/mealTemplates'
import { ConfirmDialog } from '@/components/ConfirmDialog'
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
    <section>
      <h2>Favoris</h2>
      {templates.isPending && <p>Chargement…</p>}
      {templates.isError && (
        <p role="alert" className="error">
          Impossible de charger les favoris : {templates.error.message}
        </p>
      )}
      {templates.data && templates.data.length === 0 && (
        <p>Aucun favori pour l'instant. Coche « Enregistrer comme favori » en ajoutant un repas.</p>
      )}
      {templates.data && templates.data.length > 0 && (
        <ul>
          {templates.data.map((t) => (
            <li key={t.id}>
              {t.name} · {t.calories} kcal{' '}
              <button type="button" className="danger" onClick={() => setToDelete(t)}>
                Supprimer
              </button>
            </li>
          ))}
        </ul>
      )}
      {error && (
        <p role="alert" className="error">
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
