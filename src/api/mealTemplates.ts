import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { neon } from '@/lib/neon'
import { useAuth } from '@/features/auth/authContext'
import type { MealTemplate, MealTemplateInsert } from '@/types/database'
import { assertOk, unwrap } from './unwrap'

export function useMealTemplates() {
  const { user } = useAuth()
  return useQuery({
    queryKey: ['meal_templates', user?.id],
    enabled: !!user,
    queryFn: async (): Promise<MealTemplate[]> => unwrap(await neon.from('meal_templates').select().order('name')),
  })
}

export function useCreateTemplate() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (template: MealTemplateInsert) =>
      unwrap(await neon.from('meal_templates').insert(template).select().single()),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['meal_templates'] }),
  })
}

export function useDeleteTemplate() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => assertOk(await neon.from('meal_templates').delete().eq('id', id)),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['meal_templates'] }),
  })
}
