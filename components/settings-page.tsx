"use client"

import type React from "react"

import { useState, useRef } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Settings, Bell, User, Download, Upload, Trash2, Edit, Save, X } from "lucide-react"
import { MobileNav } from "./mobile-nav"
import { NotificationSettings } from "./notification-settings"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useAuth } from "./auth-provider"
import { useUserAccount } from "@/hooks/use-user-account"
import { useDataExport } from "@/hooks/use-data-export"
import { Badge } from "@/components/ui/badge"
import { format } from "date-fns"

export function SettingsPage() {
  const { user, signOut } = useAuth()
  const { profile, loading, updateProfile, deleteAccount } = useUserAccount()
  const { exportData, importData } = useDataExport()
  const [isEditing, setIsEditing] = useState(false)
  const [editName, setEditName] = useState("")
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleEditProfile = () => {
    setEditName(profile?.name || "")
    setIsEditing(true)
  }

  const handleSaveProfile = async () => {
    if (profile && editName.trim()) {
      await updateProfile({ name: editName.trim() })
      setIsEditing(false)
    }
  }

  const handleCancelEdit = () => {
    setEditName("")
    setIsEditing(false)
  }

  const handleImportClick = () => {
    fileInputRef.current?.click()
  }

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      await importData(file)
    }
    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const handleDeleteAccount = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete your account? This will permanently remove all your data and cannot be undone.",
    )

    if (confirmed) {
      const doubleConfirmed = window.confirm(
        "This is your final warning. All your habits, progress, and achievements will be permanently deleted. Type 'DELETE' to confirm.",
      )

      if (doubleConfirmed) {
        await deleteAccount()
        await signOut()
      }
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-md mx-auto bg-white dark:bg-gray-800 min-h-screen">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white p-6">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Settings className="h-6 w-6" />
              Settings
            </h1>
          </div>
          <p className="text-indigo-100">Customize your HabitFlow experience</p>
        </div>

        {/* Settings Content */}
        <div className="p-4 pb-20">
          <Tabs defaultValue="notifications" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="notifications">
                <Bell className="h-4 w-4 mr-1" />
                Alerts
              </TabsTrigger>
              <TabsTrigger value="account">
                <User className="h-4 w-4 mr-1" />
                Account
              </TabsTrigger>
              <TabsTrigger value="data">
                <Download className="h-4 w-4 mr-1" />
                Data
              </TabsTrigger>
            </TabsList>

            <TabsContent value="notifications" className="space-y-4">
              <NotificationSettings />
            </TabsContent>

            <TabsContent value="account" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <User className="h-5 w-5" />
                    Profile Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {loading ? (
                    <div className="space-y-4">
                      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 animate-pulse"></div>
                      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2 animate-pulse"></div>
                    </div>
                  ) : profile ? (
                    <>
                      {/* Profile Picture & Name */}
                      <div className="flex items-center gap-4">
                        <Avatar className="h-16 w-16">
                          <AvatarFallback className="text-lg font-bold bg-gradient-to-r from-indigo-500 to-purple-600 text-white">
                            {profile.name.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          {isEditing ? (
                            <div className="space-y-2">
                              <Input
                                value={editName}
                                onChange={(e) => setEditName(e.target.value)}
                                placeholder="Enter your name"
                                className="font-medium"
                              />
                              <div className="flex gap-2">
                                <Button onClick={handleSaveProfile} size="sm">
                                  <Save className="h-3 w-3 mr-1" />
                                  Save
                                </Button>
                                <Button onClick={handleCancelEdit} variant="outline" size="sm">
                                  <X className="h-3 w-3 mr-1" />
                                  Cancel
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <h3 className="font-semibold text-lg">{profile.name}</h3>
                                <Button onClick={handleEditProfile} variant="ghost" size="sm">
                                  <Edit className="h-3 w-3" />
                                </Button>
                              </div>
                              <p className="text-sm text-muted-foreground">{profile.email}</p>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Account Stats */}
                      <div className="grid grid-cols-2 gap-4">
                        <div className="text-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                          <div className="text-2xl font-bold text-indigo-600">{profile.stats.level}</div>
                          <div className="text-sm text-muted-foreground">Level</div>
                        </div>
                        <div className="text-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                          <div className="text-2xl font-bold text-purple-600">{profile.stats.totalHabits}</div>
                          <div className="text-sm text-muted-foreground">Habits</div>
                        </div>
                        <div className="text-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                          <div className="text-2xl font-bold text-green-600">{profile.stats.totalCompletions}</div>
                          <div className="text-sm text-muted-foreground">Completions</div>
                        </div>
                        <div className="text-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                          <div className="text-2xl font-bold text-orange-600">{profile.stats.longestStreak}</div>
                          <div className="text-sm text-muted-foreground">Best Streak</div>
                        </div>
                      </div>

                      {/* Account Details */}
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">Account Type</span>
                          <Badge variant="secondary">{user?.email ? "Registered User" : "Demo Mode"}</Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">Member Since</span>
                          <span className="text-sm text-muted-foreground">
                            {format(new Date(profile.stats.joinedDate), "MMM d, yyyy")}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">Timezone</span>
                          <span className="text-sm text-muted-foreground">{profile.preferences.timezone}</span>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="text-center py-8">
                      <User className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">Failed to load profile</p>
                    </div>
                  )}

                  {/* Account Actions */}
                  <div className="space-y-3 pt-4 border-t">
                    <Button onClick={signOut} variant="outline" className="w-full bg-transparent">
                      Sign Out
                    </Button>
                    <Button onClick={handleDeleteAccount} variant="destructive" className="w-full" size="sm">
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete Account
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="data" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Download className="h-5 w-5" />
                    Data Management
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Export Data */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Download className="h-4 w-4 text-blue-500" />
                      <h3 className="font-medium">Export Your Data</h3>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Download all your habits, progress, and settings as a JSON file. This includes your complete habit
                      history and achievements.
                    </p>
                    <Button onClick={exportData} className="w-full">
                      <Download className="h-4 w-4 mr-2" />
                      Export All Data
                    </Button>
                  </div>

                  {/* Import Data */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Upload className="h-4 w-4 text-green-500" />
                      <h3 className="font-medium">Import Data</h3>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Import habits and progress from a previously exported HabitFlow backup file. This will replace
                      your current data.
                    </p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".json"
                      onChange={handleFileSelect}
                      className="hidden"
                    />
                    <Button onClick={handleImportClick} variant="outline" className="w-full bg-transparent">
                      <Upload className="h-4 w-4 mr-2" />
                      Import from File
                    </Button>
                  </div>

                  {/* Data Info */}
                  <div className="p-4 bg-blue-50 dark:bg-blue-950 rounded-lg border border-blue-200 dark:border-blue-800">
                    <div className="flex items-start gap-2">
                      <div className="text-blue-600 dark:text-blue-400 mt-0.5">ℹ️</div>
                      <div className="text-sm text-blue-700 dark:text-blue-300">
                        <p className="font-medium mb-1">Data Format</p>
                        <p>
                          Exported data includes habits, completions, notifications, settings, and profile information
                          in JSON format. Only import files exported from HabitFlow to ensure compatibility.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Storage Info */}
                  {profile && (
                    <div className="space-y-2">
                      <h4 className="font-medium text-sm">Storage Usage</h4>
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Habits:</span>
                          <span>{profile.stats.totalHabits}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Completions:</span>
                          <span>{profile.stats.totalCompletions}</span>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        <MobileNav />
      </div>
    </div>
  )
}
