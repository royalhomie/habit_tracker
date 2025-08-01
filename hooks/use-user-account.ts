"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/components/auth-provider"
import { useToast } from "@/hooks/use-toast"
import { supabase, isSupabaseConfigured } from "@/lib/supabase"

interface UserProfile {
  id: string
  email: string
  name: string
  avatar?: string
  createdAt: string
  preferences: {
    theme: "light" | "dark" | "system"
    language: string
    timezone: string
  }
  stats: {
    totalHabits: number
    totalCompletions: number
    longestStreak: number
    joinedDate: string
    level: number
    xp: number
  }
}

export function useUserAccount() {
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()
  const { toast } = useToast()

  // Load user profile
  useEffect(() => {
    if (user) {
      loadUserProfile()
    } else {
      setProfile(null)
      setLoading(false)
    }
  }, [user])

  const loadUserProfile = async () => {
    if (!user) return
    setLoading(true)
    try {
      if (isSupabaseConfigured()) {
        // Try to fetch from Supabase
        const { data, error } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", user.id)
          .single()
        if (error && error.code !== "PGRST116") throw error // Not found
        if (data) {
          setProfile(data)
        } else {
          // Create new profile in Supabase
          const newProfile: UserProfile = {
            id: user.id,
            email: user.email || "demo@example.com",
            name: user.user_metadata?.name || user.email?.split("@")[0] || "User",
            createdAt: new Date().toISOString(),
            preferences: {
              theme: "system",
              language: "en",
              timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            },
            stats: {
              totalHabits: 0,
              totalCompletions: 0,
              longestStreak: 0,
              joinedDate: new Date().toISOString(),
              level: 1,
              xp: 0,
            },
          }
          await supabase.from("profiles").insert([newProfile])
          setProfile(newProfile)
        }
      } else {
        // Demo mode: use localStorage
        const savedProfile = localStorage.getItem(`user-profile-${user.id}`)
        if (savedProfile) {
          setProfile(JSON.parse(savedProfile))
        } else {
          const newProfile: UserProfile = {
            id: user.id,
            email: user.email || "demo@example.com",
            name: user.user_metadata?.name || user.email?.split("@")[0] || "User",
            createdAt: new Date().toISOString(),
            preferences: {
              theme: "system",
              language: "en",
              timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            },
            stats: {
              totalHabits: 0,
              totalCompletions: 0,
              longestStreak: 0,
              joinedDate: new Date().toISOString(),
              level: 1,
              xp: 0,
            },
          }
          setProfile(newProfile)
          localStorage.setItem(`user-profile-${user.id}`, JSON.stringify(newProfile))
        }
      }
    } catch (error) {
      console.error("Failed to load user profile:", error)
      toast({
        title: "Error",
        description: "Failed to load user profile",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const updateProfile = async (updates: Partial<UserProfile>) => {
    if (!user || !profile) return
    try {
      const updatedProfile = { ...profile, ...updates }
      setProfile(updatedProfile)
      if (isSupabaseConfigured()) {
        await supabase.from("profiles").update(updates).eq("id", user.id)
      } else {
        localStorage.setItem(`user-profile-${user.id}`, JSON.stringify(updatedProfile))
      }
      toast({
        title: "Profile updated! ✨",
        description: "Your changes have been saved",
      })
    } catch (error) {
      console.error("Failed to update profile:", error)
      toast({
        title: "Error",
        description: "Failed to update profile",
        variant: "destructive",
      })
    }
  }

  const updateStats = async (stats: Partial<UserProfile["stats"]>) => {
    if (!profile) return
    const updatedProfile = {
      ...profile,
      stats: { ...profile.stats, ...stats },
    }
    setProfile(updatedProfile)
    if (isSupabaseConfigured()) {
      await supabase.from("profiles").update({ stats: updatedProfile.stats }).eq("id", user.id)
    } else {
      localStorage.setItem(`user-profile-${user?.id}`, JSON.stringify(updatedProfile))
    }
  }

  const updatePreferences = (preferences: Partial<UserProfile["preferences"]>) => {
    if (!profile) return

    updateProfile({
      preferences: { ...profile.preferences, ...preferences },
    })
  }

  const deleteAccount = async () => {
    if (!user) return

    try {
      // Clear all user data
      const keys = Object.keys(localStorage).filter((key) => key.includes(user.id))
      keys.forEach((key) => localStorage.removeItem(key))

      setProfile(null)

      toast({
        title: "Account deleted",
        description: "All your data has been removed",
      })
    } catch (error) {
      console.error("Failed to delete account:", error)
      toast({
        title: "Error",
        description: "Failed to delete account",
        variant: "destructive",
      })
    }
  }

  return {
    profile,
    loading,
    updateProfile,
    updateStats,
    updatePreferences,
    deleteAccount,
    refetch: loadUserProfile,
  }
}
