"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Input } from "@/components/ui/input"
import { Bell, BellOff, Clock, Trophy, Flame, Target, CheckCircle } from "lucide-react"
import { useNotifications } from "@/hooks/use-notifications"
import { Badge } from "@/components/ui/badge"

export function NotificationSettings() {
  const {
    permission,
    settings,
    isSupported,
    enableNotifications,
    disableNotifications,
    updateSettings,
    showNotification,
  } = useNotifications()

  const getPermissionStatus = () => {
    switch (permission) {
      case "granted":
        return { text: "Enabled", color: "bg-green-100 text-green-800", icon: Bell }
      case "denied":
        return { text: "Blocked", color: "bg-red-100 text-red-800", icon: BellOff }
      default:
        return { text: "Not Set", color: "bg-yellow-100 text-yellow-800", icon: Bell }
    }
  }

  const permissionStatus = getPermissionStatus()
  const StatusIcon = permissionStatus.icon

  const handleEnableNotifications = async () => {
    const success = await enableNotifications()
    if (success) {
      // Show a welcome notification
      setTimeout(() => {
        showNotification("Notifications Enabled! 🎉", {
          body: "You'll now receive habit reminders and achievement alerts",
          data: { type: "system" },
          storeInHistory: false,
        })
      }, 1000)
    }
  }

  const handleTestNotification = () => {
    showNotification("HabitFlow Test Notification", {
      body: "Notifications are working perfectly! 🎉",
      data: { type: "test" },
      storeInHistory: false,
    })
  }

  if (!isSupported) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <BellOff className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-medium mb-2">Notifications Not Supported</h3>
          <p className="text-sm text-muted-foreground">Your browser doesn't support push notifications</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {/* Permission Status */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Notification Settings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <StatusIcon className="h-4 w-4" />
              <span className="font-medium">Status</span>
            </div>
            <Badge className={permissionStatus.color}>{permissionStatus.text}</Badge>
          </div>

          {permission !== "granted" ? (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">
                Enable notifications to receive habit reminders and achievement alerts
              </p>
              <Button onClick={handleEnableNotifications} className="w-full">
                <Bell className="h-4 w-4 mr-2" />
                Enable Notifications
              </Button>
              {permission === "denied" && (
                <div className="p-3 bg-red-50 dark:bg-red-950 rounded-lg border border-red-200 dark:border-red-800">
                  <p className="text-sm text-red-700 dark:text-red-300">
                    Notifications are blocked. Please enable them in your browser settings and refresh the page.
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {/* Master Toggle */}
              <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div className="flex items-center gap-2">
                  <Bell className="h-4 w-4 text-green-600" />
                  <div>
                    <Label htmlFor="notifications-enabled" className="font-medium">
                      Enable Notifications
                    </Label>
                    <p className="text-xs text-muted-foreground">Master switch for all notifications</p>
                  </div>
                </div>
                <Switch
                  id="notifications-enabled"
                  checked={settings.enabled}
                  onCheckedChange={(enabled) => {
                    if (enabled) {
                      handleEnableNotifications()
                    } else {
                      disableNotifications()
                    }
                  }}
                />
              </div>

              {settings.enabled && (
                <>
                  {/* Daily Reminders */}
                  <div className="space-y-3 p-4 bg-blue-50 dark:bg-blue-950 rounded-lg border border-blue-200 dark:border-blue-800">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-blue-500" />
                        <div>
                          <Label htmlFor="daily-reminder" className="font-medium">
                            Daily Reminders
                          </Label>
                          <p className="text-xs text-muted-foreground">Get reminded about incomplete habits</p>
                        </div>
                      </div>
                      <Switch
                        id="daily-reminder"
                        checked={settings.dailyReminder}
                        onCheckedChange={(dailyReminder) => updateSettings({ dailyReminder })}
                      />
                    </div>

                    {settings.dailyReminder && (
                      <div className="space-y-2 pl-6">
                        <Label htmlFor="reminder-time" className="text-sm font-medium">
                          Reminder Time
                        </Label>
                        <Input
                          id="reminder-time"
                          type="time"
                          value={settings.reminderTime}
                          onChange={(e) => updateSettings({ reminderTime: e.target.value })}
                          className="w-full bg-white dark:bg-gray-800"
                        />
                        <p className="text-xs text-muted-foreground">
                          You'll receive a daily reminder at this time for incomplete habits
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Streak Notifications */}
                  <div className="flex items-center justify-between p-3 bg-orange-50 dark:bg-orange-950 rounded-lg border border-orange-200 dark:border-orange-800">
                    <div className="flex items-center gap-2">
                      <Flame className="h-4 w-4 text-orange-500" />
                      <div>
                        <Label htmlFor="streak-reminder" className="font-medium">
                          Streak Milestones
                        </Label>
                        <p className="text-xs text-muted-foreground">
                          Celebrate streak achievements (3, 7, 14, 30+ days)
                        </p>
                      </div>
                    </div>
                    <Switch
                      id="streak-reminder"
                      checked={settings.streakReminder}
                      onCheckedChange={(streakReminder) => updateSettings({ streakReminder })}
                    />
                  </div>

                  {/* Achievement Notifications */}
                  <div className="flex items-center justify-between p-3 bg-yellow-50 dark:bg-yellow-950 rounded-lg border border-yellow-200 dark:border-yellow-800">
                    <div className="flex items-center gap-2">
                      <Trophy className="h-4 w-4 text-yellow-500" />
                      <div>
                        <Label htmlFor="achievement-notifications" className="font-medium">
                          Achievements
                        </Label>
                        <p className="text-xs text-muted-foreground">Get notified when you unlock new achievements</p>
                      </div>
                    </div>
                    <Switch
                      id="achievement-notifications"
                      checked={settings.achievementNotifications}
                      onCheckedChange={(achievementNotifications) => updateSettings({ achievementNotifications })}
                    />
                  </div>

                  {/* Completion Notifications */}
                  <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-950 rounded-lg border border-green-200 dark:border-green-800">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <div>
                        <Label htmlFor="completion-notifications" className="font-medium">
                          Completion Celebrations
                        </Label>
                        <p className="text-xs text-muted-foreground">Instant feedback when you complete habits</p>
                      </div>
                    </div>
                    <Switch id="completion-notifications" checked={true} disabled />
                  </div>

                  {/* Sound Toggle */}
                  <div className="flex items-center justify-between p-3 bg-purple-50 dark:bg-purple-950 rounded-lg border border-purple-200 dark:border-purple-800">
                    <div className="flex items-center gap-2">
                      <Target className="h-4 w-4 text-purple-500" />
                      <div>
                        <Label htmlFor="sound-enabled" className="font-medium">
                          Notification Sound
                        </Label>
                        <p className="text-xs text-muted-foreground">Play sound with notifications</p>
                      </div>
                    </div>
                    <Switch
                      id="sound-enabled"
                      checked={settings.soundEnabled}
                      onCheckedChange={(soundEnabled) => updateSettings({ soundEnabled })}
                    />
                  </div>
                </>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Test Notification */}
      {settings.enabled && (
        <Card>
          <CardContent className="p-4">
            <Button variant="outline" className="w-full bg-transparent" onClick={handleTestNotification}>
              <Bell className="h-4 w-4 mr-2" />
              Send Test Notification
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
