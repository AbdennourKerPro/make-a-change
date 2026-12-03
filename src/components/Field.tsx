import type { ReactNode } from 'react'

type FieldProps = {
  label: string
  error?: string
  hint?: string
  children: ReactNode
}

/** Label + control + optional hint/error. The control sits inside the <label>, so it is associated implicitly. */
export function Field({ label, error, hint, children }: FieldProps) {
  return (
    <div className="field">
      <label>
        <span className="field-label">{label}</span>
        {children}
      </label>
      {hint && <p className="field-hint">{hint}</p>}
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
    </div>
  )
}
