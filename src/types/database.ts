// Hand-written to match db/migrations/0001_init.sql.
// Keep in sync with the migration when the schema changes.

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

type ProfileRow = {
  id: string
  display_name: string | null
  sex: 'male' | 'female' | null
  birth_date: string | null
  height_cm: number | null
  activity_level: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active'
  start_weight_kg: number | null
  goal_weight_kg: number | null
  daily_calorie_target: number | null
  created_at: string
  updated_at: string
}

type MealRow = {
  id: string
  user_id: string
  entry_date: string
  meal_type: 'breakfast' | 'lunch' | 'dinner' | 'snack'
  name: string
  calories: number
  protein_g: number | null
  carbs_g: number | null
  fat_g: number | null
  notes: string | null
  created_at: string
}

type MealTemplateRow = {
  id: string
  user_id: string
  name: string
  meal_type: 'breakfast' | 'lunch' | 'dinner' | 'snack' | null
  calories: number
  protein_g: number | null
  carbs_g: number | null
  fat_g: number | null
  created_at: string
}

type WorkoutRow = {
  id: string
  user_id: string
  entry_date: string
  activity: string
  duration_min: number
  calories_burned: number
  notes: string | null
  created_at: string
}

type WeighInRow = {
  id: string
  user_id: string
  entry_date: string
  weight_kg: number
  note: string | null
  created_at: string
}

type DailySummaryRow = {
  entry_date: string
  kcal_in: number
  kcal_out: number
  workout_min: number
}

type NoArgs = Record<string, never>

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: ProfileRow
        Insert: Partial<ProfileRow>
        Update: Partial<Omit<ProfileRow, 'id'>>
        Relationships: []
      }
      meals: {
        Row: MealRow
        Insert: Omit<MealRow, 'id' | 'user_id' | 'created_at' | 'protein_g' | 'carbs_g' | 'fat_g' | 'notes'> &
          Partial<Pick<MealRow, 'protein_g' | 'carbs_g' | 'fat_g' | 'notes'>>
        Update: Partial<Omit<MealRow, 'id' | 'user_id' | 'created_at'>>
        Relationships: []
      }
      meal_templates: {
        Row: MealTemplateRow
        Insert: Omit<
          MealTemplateRow,
          'id' | 'user_id' | 'created_at' | 'meal_type' | 'protein_g' | 'carbs_g' | 'fat_g'
        > &
          Partial<Pick<MealTemplateRow, 'meal_type' | 'protein_g' | 'carbs_g' | 'fat_g'>>
        Update: Partial<Omit<MealTemplateRow, 'id' | 'user_id' | 'created_at'>>
        Relationships: []
      }
      workouts: {
        Row: WorkoutRow
        Insert: Omit<WorkoutRow, 'id' | 'user_id' | 'created_at' | 'notes'> & Partial<Pick<WorkoutRow, 'notes'>>
        Update: Partial<Omit<WorkoutRow, 'id' | 'user_id' | 'created_at'>>
        Relationships: []
      }
      weigh_ins: {
        Row: WeighInRow
        Insert: Omit<WeighInRow, 'id' | 'user_id' | 'created_at' | 'note'> & Partial<Pick<WeighInRow, 'note'>>
        Update: Partial<Omit<WeighInRow, 'id' | 'user_id' | 'created_at'>>
        Relationships: []
      }
    }
    Views: { [_ in never]: never }
    Functions: {
      ensure_profile: { Args: NoArgs; Returns: ProfileRow }
      upsert_weigh_in: {
        Args: { p_entry_date: string; p_weight_kg: number; p_note?: string | null }
        Returns: WeighInRow
      }
      daily_summary: { Args: { p_from: string; p_to: string }; Returns: DailySummaryRow[] }
      active_dates: { Args: NoArgs; Returns: string[] }
    }
    Enums: { [_ in never]: never }
    CompositeTypes: { [_ in never]: never }
  }
}

type Tables = Database['public']['Tables']

export type Profile = Tables['profiles']['Row']
export type ProfileUpdate = Tables['profiles']['Update']
export type Meal = Tables['meals']['Row']
export type MealInsert = Tables['meals']['Insert']
export type MealUpdate = Tables['meals']['Update']
export type MealTemplate = Tables['meal_templates']['Row']
export type MealTemplateInsert = Tables['meal_templates']['Insert']
export type Workout = Tables['workouts']['Row']
export type WorkoutInsert = Tables['workouts']['Insert']
export type WorkoutUpdate = Tables['workouts']['Update']
export type WeighIn = Tables['weigh_ins']['Row']
export type DailySummary = DailySummaryRow
export type MealType = Meal['meal_type']
export type ActivityLevel = Profile['activity_level']
export type Sex = NonNullable<Profile['sex']>
