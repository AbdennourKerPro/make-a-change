import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { neon } from '@/lib/neon'
import { useAuth } from '@/features/auth/authContext'
import type { Meal, MealInsert, MealUpdate } from '@/types/database'
import { assertOk, unwrap } from './unwrap'

export function useMealsByDate(date: string) {
  const { user } = useAuth()
  return useQuery({
    queryKey: ['meals', 'day', date, user?.id],
    enabled: !!user,
    queryFn: async (): Promise<Meal[]> => {
      const res = await neon.from('meals').select().eq('entry_date', date).order('created_at')
      return unwrap(res)
    },
  })
}

/** One meal by id, or null when it does not exist (or belongs to someone else: RLS hides it). */
export function useMeal(id: string | undefined) {
  const { user } = useAuth()
  return useQuery({
    queryKey: ['meals', 'one', id, user?.id],
    enabled: !!user && !!id,
    queryFn: async (): Promise<Meal | null> => {
      const res = await neon
        .from('meals')
        .select()
        .eq('id', id ?? '')
        .maybeSingle()
      assertOk(res)
      return res.data
    },
  })
}

/** Every meal mutation refreshes all meal lists and the daily summaries. */
function useInvalidateMeals() {
  const queryClient = useQueryClient()
  return () => {
    void queryClient.invalidateQueries({ queryKey: ['meals'] })
    void queryClient.invalidateQueries({ queryKey: ['summary'] })
  }
}

export function useCreateMeal() {
  const invalidate = useInvalidateMeals()
  return useMutation({
    mutationFn: async (meal: MealInsert) => unwrap(await neon.from('meals').insert(meal).select().single()),
    onSuccess: invalidate,
  })
}

export function useUpdateMeal() {
  const invalidate = useInvalidateMeals()
  return useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: MealUpdate }) =>
      unwrap(await neon.from('meals').update(patch).eq('id', id).select().single()),
    onSuccess: invalidate,
  })
}

export function useDeleteMeal() {
  const invalidate = useInvalidateMeals()
  return useMutation({
    mutationFn: async (id: string) => assertOk(await neon.from('meals').delete().eq('id', id)),
    onSuccess: invalidate,
  })
}
