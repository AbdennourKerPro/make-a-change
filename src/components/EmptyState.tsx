import type { ReactNode } from 'react'

type EmptyStateProps = {
  title: string
  description?: string
  /** Typically links/buttons that create the first entry. */
  children?: ReactNode
}

export function EmptyState({ title, description, children }: EmptyStateProps) {
  return (
    <section className="empty-state">
      <h2>{title}</h2>
      {description && <p>{description}</p>}
      {children}
    </section>
  )
}
