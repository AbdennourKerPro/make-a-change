import { useQuery } from '@tanstack/react-query'
import { neon } from '@/lib/neon'
import { useAuth } from '@/features/auth/authContext'
import type { DailySummary } from '@/types/database'
import { unwrap } from './unwrap'

/** Per-day calories eaten/burned and workout minutes for an inclusive date range (days without entries are absent). */
export function useDailySummary(from: string, to: string) {
  const { user } = useAuth()
  return useQuery({
    queryKey: ['summary', 'range', from, to, user?.id],
    enabled: !!user,
    queryFn: async (): Promise<DailySummary[]> => unwrap(await neon.rpc('daily_summary', { p_from: from, p_to: to })),
  })
}

/** Every date with at least one meal, workout or weigh-in (drives streaks and milestones). */
export function useActiveDates() {
  const { user } = useAuth()
  return useQuery({
    queryKey: ['summary', 'active', user?.id],
    enabled: !!user,
    queryFn: async (): Promise<string[]> => unwrap(await neon.rpc('active_dates')),
  })
}
