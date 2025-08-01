"use client"

import { useState, useEffect } from "react"
import { supabase, isSupabaseConfigured } from "@/lib/supabase"
import { useAuth } from "@/components/auth-provider"
import { useToast } from "@/hooks/use-toast"
import type { Habit } from "@/types/habit"
import { isToday, isSameDay, subDays } from "date-fns"
import { useNotifications } from "@/hooks/use-notifications"

// Demo data for when Supabase is not configured
const DEMO_HABITS: Habit[] = [
  {
    id: "1",
    user_id: "demo-user-123",
    name: "Drink 8 glasses of water",
    description: "Stay hydrated throughout the day",
    icon: "💧",
    category: "health",
    frequency: "daily",
    created_at: new Date().toISOString(),
    completions: [],
  },
  {
    id: "2",
    user_id: "demo-user-123",
    name: "Read for 30 minutes",
    description: "Read books, articles, or educational content",
    icon: "📚",
    category: "learning",
    frequency: "daily",
    created_at: new Date().toISOString(),
    completions: [],
  },
  {
    id: "3",
    user_id: "demo-user-123",
    name: "Exercise",
    description: "Any form of physical activity",
    icon: "💪",
    category: "fitness",
    frequency: "daily",
    created_at: new Date().toISOString(),
    completions: [],
  },
]

export function useHabits() {
  const [habits, setHabits] = useState<Habit[]>([])
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()
  const { toast } = useToast()
  const { settings } = useNotifications()

  useEffect(() => {
    if (user) {
      if (isSupabaseConfigured()) {
        fetchHabits()
      } else {
        // Demo mode - load from localStorage or use demo data
        loadDemoHabits()
      }
    }
  }, [user])

  const loadDemoHabits = () => {
    try {
      const stored = localStorage.getItem("demo-habits")
      const storedCompletions = localStorage.getItem("demo-completions")

      if (stored) {
        const parsedHabits = JSON.parse(stored)
        const parsedCompletions = storedCompletions ? JSON.parse(storedCompletions) : []

        const habitsWithCompletions = parsedHabits.map((habit: Habit) => ({
          ...habit,
          completions: parsedCompletions.filter((c: any) => c.habit_id === habit.id),
        }))

        setHabits(habitsWithCompletions)
      } else {
        setHabits(DEMO_HABITS)
        localStorage.setItem("demo-habits", JSON.stringify(DEMO_HABITS))
      }
    } catch (error) {
      setHabits(DEMO_HABITS)
    } finally {
      setLoading(false)
    }
  }

  const fetchHabits = async () => {
    try {
      const { data: habitsData, error: habitsError } = await supabase
        .from("habits")
        .select("*")
        .eq("user_id", user?.id)
        .order("created_at", { ascending: false })

      if (habitsError) throw habitsError

      const { data: completionsData, error: completionsError } = await supabase
        .from("habit_completions")
        .select("*")
        .eq("user_id", user?.id)

      if (completionsError) throw completionsError

      const habitsWithCompletions = habitsData.map((habit) => ({
        ...habit,
        completions: completionsData.filter((c) => c.habit_id === habit.id),
      }))

      setHabits(habitsWithCompletions)
    } catch (error) {
      console.error("Error fetching habits:", error)
      toast({
        title: "Error",
        description: "Failed to load habits",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  // Helper to insert a reminder for a habit
  const insertHabitReminder = async (habit) => {
    if (!isSupabaseConfigured() || !user || !settings.enabled) return;
    // Schedule for today at the user's preferred reminder time
    const [hours, minutes] = (settings.reminderTime || "20:00").split(":").map(Number)
    const remindAt = new Date()
    remindAt.setHours(hours, minutes, 0, 0)
    if (remindAt < new Date()) remindAt.setDate(remindAt.getDate() + 1) // If time has passed, schedule for tomorrow
    await supabase.from("reminders").insert([
      {
        user_id: user.id,
        habit_id: habit.id,
        message: `Time to work on \"${habit.name}\"! ${habit.icon}`,
        remind_at: remindAt.toISOString(),
      },
    ])
  }

  const createHabit = async (habitData: Omit<Habit, "id" | "user_id" | "created_at" | "completions">) => {
    try {
      if (!isSupabaseConfigured()) {
        // Demo mode - save to localStorage
        const newHabit: Habit = {
          ...habitData,
          id: Date.now().toString(),
          user_id: user?.id || "demo-user-123",
          created_at: new Date().toISOString(),
          completions: [],
        }

        const updatedHabits = [newHabit, ...habits]
        setHabits(updatedHabits)
        localStorage.setItem("demo-habits", JSON.stringify(updatedHabits))
        return
      }

      const { data, error } = await supabase
        .from("habits")
        .insert([
          {
            ...habitData,
            user_id: user?.id,
          },
        ])
        .select()
        .single()

      if (error) throw error

      setHabits((prev) => [{ ...data, completions: [] }, ...prev])
      await insertHabitReminder(data)
    } catch (error) {
      console.error("Error creating habit:", error)
      throw error
    }
  }

  const updateHabit = async (habitId: string, habitData: Partial<Habit>) => {
    try {
      if (!isSupabaseConfigured()) {
        // Demo mode - update in localStorage
        const updatedHabits = habits.map((habit) => (habit.id === habitId ? { ...habit, ...habitData } : habit))
        setHabits(updatedHabits)
        localStorage.setItem("demo-habits", JSON.stringify(updatedHabits))
        return
      }

      const { data, error } = await supabase
        .from("habits")
        .update({
          name: habitData.name,
          description: habitData.description,
          icon: habitData.icon,
          category: habitData.category,
          frequency: habitData.frequency,
        })
        .eq("id", habitId)
        .select()
        .single()

      if (error) throw error

      setHabits((prev) => prev.map((habit) => (habit.id === habitId ? { ...habit, ...data } : habit)))
      await insertHabitReminder({ ...data, id: habitId })
    } catch (error) {
      console.error("Error updating habit:", error)
      throw error
    }
  }

  const deleteHabit = async (habitId: string) => {
    try {
      if (!isSupabaseConfigured()) {
        // Demo mode - remove from localStorage
        const updatedHabits = habits.filter((h) => h.id !== habitId)
        setHabits(updatedHabits)
        localStorage.setItem("demo-habits", JSON.stringify(updatedHabits))

        // Also remove completions
        const storedCompletions = localStorage.getItem("demo-completions")
        if (storedCompletions) {
          const completions = JSON.parse(storedCompletions)
          const updatedCompletions = completions.filter((c: any) => c.habit_id !== habitId)
          localStorage.setItem("demo-completions", JSON.stringify(updatedCompletions))
        }

        toast({
          title: "Habit deleted",
          description: "The habit has been removed successfully.",
        })
        return
      }

      const { error } = await supabase.from("habits").delete().eq("id", habitId)

      if (error) throw error

      setHabits((prev) => prev.filter((h) => h.id !== habitId))
      toast({
        title: "Habit deleted",
        description: "The habit has been removed successfully.",
      })
    } catch (error) {
      console.error("Error deleting habit:", error)
      toast({
        title: "Error",
        description: "Failed to delete habit",
        variant: "destructive",
      })
    }
  }

  const checkInHabit = async (habitId: string) => {
    try {
      const completion = {
        id: Date.now().toString(),
        habit_id: habitId,
        user_id: user?.id || "demo-user-123",
        completed_at: new Date().toISOString(),
        created_at: new Date().toISOString(),
      }

      if (!isSupabaseConfigured()) {
        // Demo mode - save to localStorage
        const storedCompletions = localStorage.getItem("demo-completions")
        const completions = storedCompletions ? JSON.parse(storedCompletions) : []
        const updatedCompletions = [...completions, completion]
        localStorage.setItem("demo-completions", JSON.stringify(updatedCompletions))

        setHabits((prev) =>
          prev.map((habit) =>
            habit.id === habitId ? { ...habit, completions: [...(habit.completions || []), completion] } : habit,
          ),
        )

        toast({
          title: "Great job! 🎉",
          description: "Habit completed for today!",
        })
        return
      }

      const { data, error } = await supabase
        .from("habit_completions")
        .insert([
          {
            habit_id: habitId,
            user_id: user?.id,
            completed_at: new Date().toISOString(),
          },
        ])
        .select()
        .single()

      if (error) throw error

      setHabits((prev) =>
        prev.map((habit) =>
          habit.id === habitId ? { ...habit, completions: [...(habit.completions || []), data] } : habit,
        ),
      )

      toast({
        title: "Great job! 🎉",
        description: "Habit completed for today!",
      })
    } catch (error) {
      console.error("Error checking in habit:", error)
      toast({
        title: "Error",
        description: "Failed to check in habit",
        variant: "destructive",
      })
    }
  }

  const getHabitStreak = (habitId: string) => {
    const habit = habits.find((h) => h.id === habitId)
    if (!habit?.completions) return 0

    const completions = habit.completions.map((c) => new Date(c.completed_at)).sort((a, b) => b.getTime() - a.getTime())

    if (completions.length === 0) return 0

    let streak = 0
    let currentDate = new Date()

    // Check if completed today
    if (!completions.some((date) => isToday(date))) {
      // If not completed today, check yesterday
      currentDate = subDays(currentDate, 1)
      if (!completions.some((date) => isSameDay(date, currentDate))) {
        return 0
      }
    }

    // Count consecutive days
    while (completions.some((date) => isSameDay(date, currentDate))) {
      streak++
      currentDate = subDays(currentDate, 1)
    }

    return streak
  }

  const getTodayProgress = () => {
    if (habits.length === 0) return 0
    const completedToday = habits.filter((habit) =>
      habit.completions?.some((c) => isToday(new Date(c.completed_at))),
    ).length
    return (completedToday / habits.length) * 100
  }

  const getCompletionsForDate = (date: Date) => {
    return habits.flatMap((habit) =>
      (habit.completions || [])
        .filter((c) => isSameDay(new Date(c.completed_at), date))
        .map((c) => ({ ...c, habit_id: habit.id, habit_name: habit.name, habit_icon: habit.icon })),
    )
  }

  return {
    habits,
    loading,
    createHabit,
    updateHabit,
    deleteHabit,
    checkInHabit,
    getHabitStreak,
    getTodayProgress,
    getCompletionsForDate,
    refetch: isSupabaseConfigured() ? fetchHabits : loadDemoHabits,
  }
}
