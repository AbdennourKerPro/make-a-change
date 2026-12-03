import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { neon } from '@/lib/neon'
import { useAuth } from '@/features/auth/authContext'
import type { WeighIn } from '@/types/database'
import { assertOk, unwrap } from './unwrap'

/** Latest weigh-in, or null when none exists yet. */
export function useLatestWeighIn() {
  const { user } = useAuth()
  return useQuery({
    queryKey: ['weigh_ins', 'latest', user?.id],
    enabled: !!user,
    queryFn: async (): Promise<WeighIn | null> => {
      const res = await neon.from('weigh_ins').select().order('entry_date', { ascending: false }).limit(1).maybeSingle()
      assertOk(res)
      return res.data
    },
  })
}

/** Creates the weigh-in for a day, or replaces the existing one (one per day). */
export function useUpsertWeighIn() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: { date: string; weightKg: number; note?: string | null }) =>
      unwrap(
        await neon.rpc('upsert_weigh_in', {
          p_entry_date: input.date,
          p_weight_kg: input.weightKg,
          p_note: input.note ?? null,
        }),
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['weigh_ins'] })
      void queryClient.invalidateQueries({ queryKey: ['summary'] })
    },
  })
}
