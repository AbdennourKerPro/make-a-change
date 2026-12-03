import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { neon } from '@/lib/neon'
import { useAuth } from '@/features/auth/authContext'
import type { Workout, WorkoutInsert, WorkoutUpdate } from '@/types/database'
import { assertOk, unwrap } from './unwrap'

export function useWorkoutsByDate(date: string) {
  const { user } = useAuth()
  return useQuery({
    queryKey: ['workouts', 'day', date, user?.id],
    enabled: !!user,
    queryFn: async (): Promise<Workout[]> => {
      const res = await neon.from('workouts').select().eq('entry_date', date).order('created_at')
      return unwrap(res)
    },
  })
}

/** Workouts in an inclusive date range, ascending by date. */
export function useWorkoutsInRange(from: string, to: string) {
  const { user } = useAuth()
  return useQuery({
    queryKey: ['workouts', 'range', from, to, user?.id],
    enabled: !!user,
    queryFn: async (): Promise<Workout[]> => {
      const res = await neon.from('workouts').select().gte('entry_date', from).lte('entry_date', to).order('entry_date')
      return unwrap(res)
    },
  })
}

/** Total number of workouts ever logged (for milestones). Fetches ids only. */
export function useWorkoutsCount() {
  const { user } = useAuth()
  return useQuery({
    queryKey: ['workouts', 'count', user?.id],
    enabled: !!user,
    queryFn: async (): Promise<number> => unwrap(await neon.from('workouts').select('id')).length,
  })
}

/** One workout by id, or null when it does not exist (or belongs to someone else: RLS hides it). */
export function useWorkout(id: string | undefined) {
  const { user } = useAuth()
  return useQuery({
    queryKey: ['workouts', 'one', id, user?.id],
    enabled: !!user && !!id,
    queryFn: async (): Promise<Workout | null> => {
      const res = await neon
        .from('workouts')
        .select()
        .eq('id', id ?? '')
        .maybeSingle()
      assertOk(res)
      return res.data
    },
  })
}

/** Every workout mutation refreshes all workout lists and the daily summaries. */
function useInvalidateWorkouts() {
  const queryClient = useQueryClient()
  return () => {
    void queryClient.invalidateQueries({ queryKey: ['workouts'] })
    void queryClient.invalidateQueries({ queryKey: ['summary'] })
  }
}

export function useCreateWorkout() {
  const invalidate = useInvalidateWorkouts()
  return useMutation({
    mutationFn: async (workout: WorkoutInsert) => unwrap(await neon.from('workouts').insert(workout).select().single()),
    onSuccess: invalidate,
  })
}

export function useUpdateWorkout() {
  const invalidate = useInvalidateWorkouts()
  return useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: WorkoutUpdate }) =>
      unwrap(await neon.from('workouts').update(patch).eq('id', id).select().single()),
    onSuccess: invalidate,
  })
}

export function useDeleteWorkout() {
  const invalidate = useInvalidateWorkouts()
  return useMutation({
    mutationFn: async (id: string) => assertOk(await neon.from('workouts').delete().eq('id', id)),
    onSuccess: invalidate,
  })
}
