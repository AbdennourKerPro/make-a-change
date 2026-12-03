type ApiError = { message: string; code?: string; hint?: string | null; details?: string | null }

function describe(e: ApiError): string {
  const extra = [e.code, e.details, e.hint].filter(Boolean).join(' · ')
  return extra ? `${e.message} (${extra})` : e.message
}

/**
 * Returns `data` or throws a real Error (TanStack Query needs thrown errors).
 * Generic over the whole response so the success branch of PostgREST's union type is inferred.
 */
export function unwrap<R extends { data: unknown; error: ApiError | null }>(res: R): NonNullable<R['data']> {
  if (res.error) throw new Error(describe(res.error))
  if (res.data === null || res.data === undefined) throw new Error('Réponse vide du serveur.')
  return res.data
}

/** Like `unwrap` for calls that return nothing useful (delete, update without select). */
export function assertOk(res: { error: ApiError | null }): void {
  if (res.error) throw new Error(describe(res.error))
}
