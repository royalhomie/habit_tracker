"use client"

import { useState, useEffect, useCallback } from "react"
import { useAuth } from "@/components/auth-provider"
import { useToast } from "@/hooks/use-toast"
import { supabase } from "@/lib/supabase"

interface NotificationSettings {
  enabled: boolean
  dailyReminder: boolean
  streakReminder: boolean
  achievementNotifications: boolean
  reminderTime: string // HH:MM format
  soundEnabled: boolean
}

interface StoredNotification {
  id: string
  title: string
  message: string
  type: "daily" | "streak" | "achievement" | "completion" | "perfect-day"
  timestamp: string
  read: boolean
  habitId?: string
  habitName?: string
  icon?: string
  data?: any
}

interface ScheduledNotification {
  id: string
  habitId: string
  habitName: string
  type: "daily" | "streak" | "achievement"
  scheduledTime: string
  message: string
}

export function useNotifications() {
  const [permission, setPermission] = useState<NotificationPermission>("default")
  const [settings, setSettings] = useState<NotificationSettings>({
    enabled: false,
    dailyReminder: true,
    streakReminder: true,
    achievementNotifications: true,
    reminderTime: "20:00",
    soundEnabled: true,
  })
  const [notifications, setNotifications] = useState<StoredNotification[]>([])
  const [scheduledNotifications, setScheduledNotifications] = useState<ScheduledNotification[]>([])
  const [activeTimers, setActiveTimers] = useState<Map<string, NodeJS.Timeout>>(new Map())
  const { user } = useAuth()
  const { toast } = useToast()

  // Load settings and notifications from localStorage
  useEffect(() => {
    if (user) {
      const savedSettings = localStorage.getItem(`notification-settings-${user.id}`)
      const savedNotifications = localStorage.getItem(`notifications-${user.id}`)

      if (savedSettings) {
        try {
          setSettings(JSON.parse(savedSettings))
        } catch (error) {
          console.error("Failed to load notification settings:", error)
        }
      }

      if (savedNotifications) {
        try {
          setNotifications(JSON.parse(savedNotifications))
        } catch (error) {
          console.error("Failed to load notifications:", error)
        }
      }
    }

    // Check current permission
    if ("Notification" in window) {
      setPermission(Notification.permission)
    }
  }, [user])

  // Listen for real-time reminders from Supabase
  useEffect(() => {
    if (!user || !settings.enabled) return;

    const channel = supabase
      .channel('reminders')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'reminders', filter: `user_id=eq.${user.id}` },
        (payload) => {
          const reminder = payload.new;
          if (Notification.permission === "granted" && settings.enabled) {
            new Notification("Habit Reminder", { body: reminder.message });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, settings.enabled]);

  // Save settings to localStorage
  const saveSettings = useCallback(
    (newSettings: NotificationSettings) => {
      if (!user) return
      setSettings(newSettings)
      localStorage.setItem(`notification-settings-${user.id}`, JSON.stringify(newSettings))
    },
    [user],
  )

  // Save notifications to localStorage
  const saveNotifications = useCallback(
    (newNotifications: StoredNotification[]) => {
      if (!user) return
      setNotifications(newNotifications)
      localStorage.setItem(`notifications-${user.id}`, JSON.stringify(newNotifications))
    },
    [user],
  )

  // Request notification permission
  const requestPermission = async (): Promise<boolean> => {
    if (!("Notification" in window)) {
      toast({
        title: "Notifications not supported",
        description: "Your browser doesn't support notifications",
        variant: "destructive",
      })
      return false
    }

    try {
      const result = await Notification.requestPermission()
      setPermission(result)

      if (result === "granted") {
        toast({
          title: "Notifications enabled! 🔔",
          description: "You'll receive habit reminders",
        })
        return true
      } else {
        toast({
          title: "Notifications disabled",
          description: "You can enable them later in settings",
          variant: "destructive",
        })
        return false
      }
    } catch (error) {
      console.error("Error requesting notification permission:", error)
      return false
    }
  }

  // Store notification in history
  const storeNotification = useCallback(
    (notification: Omit<StoredNotification, "id" | "timestamp" | "read">) => {
      const newNotification: StoredNotification = {
        ...notification,
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        read: false,
      }

      setNotifications((prev) => {
        const updated = [newNotification, ...prev].slice(0, 50) // Keep last 50 notifications
        if (user) {
          localStorage.setItem(`notifications-${user.id}`, JSON.stringify(updated))
        }
        return updated
      })

      return newNotification
    },
    [user],
  )

  // Show immediate notification
  const showNotification = useCallback(
    (title: string, options?: NotificationOptions & { storeInHistory?: boolean }) => {
      if (permission !== "granted" || !settings.enabled) return

      try {
        const notification = new Notification(title, {
          icon: "/icon-192x192.png",
          badge: "/icon-192x192.png",
          tag: "habitflow-notification",
          requireInteraction: false,
          ...options,
        })

        // Store in notification history
        if (options?.storeInHistory !== false) {
          storeNotification({
            title,
            message: options?.body || "",
            type: (options?.data?.type as any) || "daily",
            habitId: options?.data?.habitId,
            habitName: options?.data?.habitName,
            icon: options?.data?.icon,
            data: options?.data,
          })
        }

        // Auto close after 5 seconds
        setTimeout(() => notification.close(), 5000)

        // Handle click
        notification.onclick = () => {
          window.focus()
          notification.close()
        }

        return notification
      } catch (error) {
        console.error("Error showing notification:", error)
      }
    },
    [permission, settings.enabled, storeNotification],
  )

  // Clear all active timers
  const clearAllTimers = useCallback(() => {
    setActiveTimers((prevTimers) => {
      prevTimers.forEach((timer) => clearTimeout(timer));
      return new Map();
    });
  }, []);

  // Schedule daily habit reminders
  const scheduleDailyReminders = useCallback(
    (habits: any[]) => {
      if (!settings.enabled || !settings.dailyReminder || !user) return

      // Clear existing timers
      clearAllTimers()

      const newTimers = new Map<string, NodeJS.Timeout>()
      const newNotifications: ScheduledNotification[] = []

      habits.forEach((habit) => {
        const notificationId = `daily-${habit.id}-${Date.now()}`
        const message = `Time to work on "${habit.name}"! ${habit.icon}`

        newNotifications.push({
          id: notificationId,
          habitId: habit.id,
          habitName: habit.name,
          type: "daily",
          scheduledTime: settings.reminderTime,
          message,
        })

        // Schedule for today if time hasn't passed, otherwise tomorrow
        const now = new Date()
        const [hours, minutes] = settings.reminderTime.split(":").map(Number)
        const scheduledTime = new Date()
        scheduledTime.setHours(hours, minutes, 0, 0)

        if (scheduledTime <= now) {
          scheduledTime.setDate(scheduledTime.getDate() + 1)
        }

        const timeUntilNotification = scheduledTime.getTime() - now.getTime()

        // Schedule the notification
        const timer = setTimeout(() => {
          showNotification("HabitFlow Reminder", {
            body: message,
            data: {
              habitId: habit.id,
              habitName: habit.name,
              icon: habit.icon,
              type: "daily",
            },
            storeInHistory: true,
          })
        }, timeUntilNotification)

        newTimers.set(notificationId, timer)
      })

      setActiveTimers(newTimers)
      setScheduledNotifications(newNotifications)
    },
    [settings.enabled, settings.dailyReminder, settings.reminderTime, user, clearAllTimers, showNotification],
  )

  // Send streak milestone notification
  const notifyStreakMilestone = useCallback(
    (habitName: string, streak: number, icon: string) => {
      if (!settings.enabled || !settings.streakReminder) return

      const milestones = [3, 7, 14, 30, 50, 100]
      if (!milestones.includes(streak)) return

      const messages = {
        3: "Great start! 🌱",
        7: "One week strong! 💪",
        14: "Two weeks of consistency! 🔥",
        30: "One month milestone! 🏆",
        50: "Fifty days of dedication! ⭐",
        100: "One hundred days! You're unstoppable! 🎉",
      }

      showNotification(`${streak}-Day Streak Achievement!`, {
        body: `${messages[streak as keyof typeof messages]} Keep up "${habitName}" ${icon}`,
        data: {
          type: "streak",
          streak,
          habitName,
          icon,
        },
        storeInHistory: true,
      })
    },
    [settings.enabled, settings.streakReminder, showNotification],
  )

  // Send achievement notification
  const notifyAchievement = useCallback(
    (title: string, description: string) => {
      if (!settings.enabled || !settings.achievementNotifications) return

      showNotification(`🏆 ${title}`, {
        body: description,
        data: { type: "achievement" },
        storeInHistory: true,
      })
    },
    [settings.enabled, settings.achievementNotifications, showNotification],
  )

  // Send completion celebration
  const notifyCompletion = useCallback(
    (habitName: string, icon: string) => {
      if (!settings.enabled) return

      const celebrations = ["Awesome work! 🎉", "You did it! 💪", "Great job! ⭐", "Keep it up! 🔥", "Well done! 👏"]
      const randomCelebration = celebrations[Math.floor(Math.random() * celebrations.length)]

      showNotification("Habit Completed!", {
        body: `${randomCelebration} "${habitName}" ${icon}`,
        data: {
          type: "completion",
          habitName,
          icon,
        },
        storeInHistory: true,
      })
    },
    [settings.enabled, showNotification],
  )

  // Send perfect day notification
  const notifyPerfectDay = useCallback(() => {
    if (!settings.enabled) return

    showNotification("Perfect Day! 🌟", {
      body: "You completed all your habits today! Amazing consistency! 🎯",
      data: { type: "perfect-day" },
      storeInHistory: true,
    })
  }, [settings.enabled, showNotification])

  // Enable notifications with permission request
  const enableNotifications = async () => {
    const granted = await requestPermission()
    if (granted) {
      saveSettings({ ...settings, enabled: true })
    }
    return granted
  }

  // Disable notifications
  const disableNotifications = useCallback(() => {
    saveSettings({ ...settings, enabled: false })
    clearAllTimers()
    setScheduledNotifications([])
  }, [settings, saveSettings, clearAllTimers])

  // Update notification settings
  const updateSettings = useCallback(
    (newSettings: Partial<NotificationSettings>) => {
      saveSettings({ ...settings, ...newSettings })
    },
    [settings, saveSettings],
  )

  // Mark notification as read
  const markAsRead = useCallback(
    (notificationId: string) => {
      setNotifications((prev) => {
        const updated = prev.map((n) => (n.id === notificationId ? { ...n, read: true } : n))
        if (user) {
          localStorage.setItem(`notifications-${user.id}`, JSON.stringify(updated))
        }
        return updated
      })
    },
    [user],
  )

  // Mark all notifications as read
  const markAllAsRead = useCallback(() => {
    setNotifications((prev) => {
      const updated = prev.map((n) => ({ ...n, read: true }))
      if (user) {
        localStorage.setItem(`notifications-${user.id}`, JSON.stringify(updated))
      }
      return updated
    })
  }, [user])

  // Clear all notifications
  const clearAllNotifications = useCallback(() => {
    setNotifications([])
    if (user) {
      localStorage.removeItem(`notifications-${user.id}`)
    }
  }, [user])

  // Get unread count
  const unreadCount = notifications.filter((n) => !n.read).length

  // Check if notifications are supported
  const isSupported = "Notification" in window

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearAllTimers()
    }
  }, [clearAllTimers])

  return {
    permission,
    settings,
    notifications,
    scheduledNotifications,
    unreadCount,
    isSupported,
    requestPermission,
    enableNotifications,
    disableNotifications,
    updateSettings,
    scheduleDailyReminders,
    notifyStreakMilestone,
    notifyAchievement,
    notifyCompletion,
    notifyPerfectDay,
    showNotification,
    markAsRead,
    markAllAsRead,
    clearAllNotifications,
  }
}
