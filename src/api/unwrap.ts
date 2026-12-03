type Result<T> = { data: T | null; error: { message: string } | null }

/** Returns `data` or throws a real Error (TanStack Query needs thrown errors). */
export function unwrap<T>(res: Result<T>): T {
  if (res.error) throw new Error(res.error.message)
  if (res.data === null) throw new Error('Réponse vide du serveur.')
  return res.data
}

/** Like `unwrap` for calls that return nothing useful (delete, update without select). */
export function assertOk(res: { error: { message: string } | null }): void {
  if (res.error) throw new Error(res.error.message)
}
