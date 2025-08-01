"use client"

import { useAuth } from "@/components/auth-provider"
import { useHabits } from "@/hooks/use-habits"
import { useNotifications } from "@/hooks/use-notifications"
import { useUserAccount } from "@/hooks/use-user-account"
import { useToast } from "@/hooks/use-toast"

interface ExportData {
  version: string
  exportDate: string
  user: {
    id: string
    email: string
    profile: any
  }
  habits: any[]
  completions: any[]
  notifications: any[]
  settings: any
  metadata: {
    totalHabits: number
    totalCompletions: number
    exportSize: string
  }
}

export function useDataExport() {
  const { user } = useAuth()
  const { habits } = useHabits()
  const { notifications, settings } = useNotifications()
  const { profile } = useUserAccount()
  const { toast } = useToast()

  const exportData = async (): Promise<void> => {
    if (!user) {
      toast({
        title: "Error",
        description: "You must be logged in to export data",
        variant: "destructive",
      })
      return
    }

    try {
      // Gather all user data
      const completions = habits.flatMap((habit) =>
        (habit.completions || []).map((completion) => ({
          ...completion,
          habitName: habit.name,
          habitIcon: habit.icon,
        })),
      )

      const exportData: ExportData = {
        version: "1.0.0",
        exportDate: new Date().toISOString(),
        user: {
          id: user.id,
          email: user.email || "",
          profile: profile,
        },
        habits: habits.map((habit) => ({
          ...habit,
          completions: undefined, // Remove completions from habits to avoid duplication
        })),
        completions,
        notifications,
        settings,
        metadata: {
          totalHabits: habits.length,
          totalCompletions: completions.length,
          exportSize: "0 KB", // Will be calculated after stringification
        },
      }

      // Calculate export size
      const jsonString = JSON.stringify(exportData, null, 2)
      exportData.metadata.exportSize = `${(new Blob([jsonString]).size / 1024).toFixed(1)} KB`

      // Create and download file
      const blob = new Blob([JSON.stringify(exportData, null, 2)], {
        type: "application/json",
      })

      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = `habitflow-export-${new Date().toISOString().split("T")[0]}.json`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)

      toast({
        title: "Export successful! 📁",
        description: `Downloaded ${exportData.metadata.totalHabits} habits and ${exportData.metadata.totalCompletions} completions`,
      })
    } catch (error) {
      console.error("Export failed:", error)
      toast({
        title: "Export failed",
        description: "There was an error exporting your data",
        variant: "destructive",
      })
    }
  }

  const importData = async (file: File): Promise<void> => {
    if (!user) {
      toast({
        title: "Error",
        description: "You must be logged in to import data",
        variant: "destructive",
      })
      return
    }

    try {
      const text = await file.text()
      const importData: ExportData = JSON.parse(text)

      // Validate import data
      if (!importData.version || !importData.habits || !importData.completions) {
        throw new Error("Invalid export file format")
      }

      // Confirm import
      const confirmed = window.confirm(
        `This will import ${importData.metadata.totalHabits} habits and ${importData.metadata.totalCompletions} completions. This will replace your current data. Continue?`,
      )

      if (!confirmed) return

      // Import habits
      const habitsWithCompletions = importData.habits.map((habit) => ({
        ...habit,
        id: `imported-${habit.id}-${Date.now()}`, // Generate new IDs to avoid conflicts
        user_id: user.id,
        completions: importData.completions
          .filter((c) => c.habit_id === habit.id)
          .map((c) => ({
            ...c,
            id: `imported-${c.id}-${Date.now()}`,
            habit_id: `imported-${habit.id}-${Date.now()}`,
            user_id: user.id,
          })),
      }))

      // Save to localStorage
      localStorage.setItem("demo-habits", JSON.stringify(habitsWithCompletions))

      const allCompletions = habitsWithCompletions.flatMap((h) => h.completions || [])
      localStorage.setItem("demo-completions", JSON.stringify(allCompletions))

      // Import settings if available
      if (importData.settings) {
        localStorage.setItem(`notification-settings-${user.id}`, JSON.stringify(importData.settings))
      }

      // Import profile if available
      if (importData.user.profile) {
        localStorage.setItem(
          `user-profile-${user.id}`,
          JSON.stringify({
            ...importData.user.profile,
            id: user.id,
            email: user.email,
          }),
        )
      }

      toast({
        title: "Import successful! 🎉",
        description: `Imported ${importData.metadata.totalHabits} habits and ${importData.metadata.totalCompletions} completions`,
      })

      // Refresh the page to load new data
      window.location.reload()
    } catch (error) {
      console.error("Import failed:", error)
      toast({
        title: "Import failed",
        description: "There was an error importing your data. Please check the file format.",
        variant: "destructive",
      })
    }
  }

  return {
    exportData,
    importData,
  }
}
