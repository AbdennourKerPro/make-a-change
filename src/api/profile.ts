import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { neon } from '@/lib/neon'
import { useAuth } from '@/features/auth/authContext'
import type { Profile, ProfileUpdate } from '@/types/database'
import { unwrap } from './unwrap'

const profileKey = (userId: string | undefined) => ['profile', userId] as const

/** Loads the profile, creating it on first call (ensure_profile is idempotent). */
export function useProfile() {
  const { user } = useAuth()
  return useQuery({
    queryKey: profileKey(user?.id),
    enabled: !!user,
    queryFn: async () => unwrap(await neon.rpc('ensure_profile')),
  })
}

export function useUpdateProfile() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (patch: ProfileUpdate) => {
      if (!user) throw new Error('Non connecté.')
      return unwrap(await neon.from('profiles').update(patch).eq('id', user.id).select().single())
    },
    onSuccess: (profile) => {
      queryClient.setQueryData(profileKey(user?.id), profile)
    },
  })
}

/** A profile is complete once onboarding has filled everything needed for calorie targets. */
export function isProfileComplete(p: Profile): boolean {
  return (
    p.height_cm !== null &&
    p.sex !== null &&
    p.birth_date !== null &&
    p.goal_weight_kg !== null &&
    p.daily_calorie_target !== null
  )
}
