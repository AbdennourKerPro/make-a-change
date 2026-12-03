type ApiError = { message: string; code?: string; hint?: string | null; details?: string | null }
type Result<T> = { data: T | null; error: ApiError | null }

function describe(e: ApiError): string {
  const extra = [e.code, e.details, e.hint].filter(Boolean).join(' · ')
  return extra ? `${e.message} (${extra})` : e.message
}

/** Returns `data` or throws a real Error (TanStack Query needs thrown errors). */
export function unwrap<T>(res: Result<T>): T {
  if (res.error) throw new Error(describe(res.error))
  if (res.data === null) throw new Error('Réponse vide du serveur.')
  return res.data
}

/** Like `unwrap` for calls that return nothing useful (delete, update without select). */
export function assertOk(res: { error: ApiError | null }): void {
  if (res.error) throw new Error(describe(res.error))
}
