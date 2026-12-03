import { useQueryClient } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { neon } from '@/lib/neon'
import { AuthContext, type AuthState } from './authContext'

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const { data, isPending, refetch } = neon.auth.useSession()

  const value: AuthState = {
    session: data?.session ?? null,
    user: data?.user ?? null,
    loading: isPending,
    refresh: async () => {
      await refetch()
    },
    signOut: async () => {
      await neon.auth.signOut()
      queryClient.clear()
    },
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
