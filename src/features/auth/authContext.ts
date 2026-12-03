import { createContext, useContext } from 'react'
import type { neon } from '@/lib/neon'

type SessionResult = ReturnType<typeof neon.auth.useSession>
type SessionData = NonNullable<SessionResult['data']>

export type AuthState = {
  session: SessionData['session'] | null
  user: SessionData['user'] | null
  loading: boolean
  /** Re-reads the session from the auth server (call after signing in). */
  refresh: () => Promise<void>
  signOut: () => Promise<void>
}

export const AuthContext = createContext<AuthState | null>(null)

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
