import { neon } from '@/lib/neon'
import type { Meal, WeighIn, Workout } from '@/types/database'

const PAGE_SIZE = 1000

type Page<T> = PromiseLike<{ data: T[] | null; error: { message: string } | null }>

/** Reads every row by walking the table in pages (the Data API caps the rows returned per request). */
async function fetchAll<T>(page: (from: number, to: number) => Page<T>): Promise<T[]> {
  const rows: T[] = []
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await page(from, from + PAGE_SIZE - 1)
    if (error) throw new Error(error.message)
    const chunk = data ?? []
    rows.push(...chunk)
    if (chunk.length < PAGE_SIZE) return rows
  }
}

export const fetchAllMeals = (): Promise<Meal[]> =>
  fetchAll((a, b) => neon.from('meals').select().order('entry_date').order('created_at').range(a, b))

export const fetchAllWorkouts = (): Promise<Workout[]> =>
  fetchAll((a, b) => neon.from('workouts').select().order('entry_date').order('created_at').range(a, b))

export const fetchAllWeighIns = (): Promise<WeighIn[]> =>
  fetchAll((a, b) => neon.from('weigh_ins').select().order('entry_date').range(a, b))
