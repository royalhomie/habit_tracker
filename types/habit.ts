export interface Habit {
  id: string
  user_id: string
  name: string
  description?: string
  icon: string
  category: string
  frequency: "daily" | "weekly" | "monthly"
  created_at: string
  completions?: HabitCompletion[]
}

export interface HabitCompletion {
  id: string
  habit_id: string
  user_id: string
  completed_at: string
  created_at: string
}
