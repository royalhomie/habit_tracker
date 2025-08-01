"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Plus, Search, Edit, Trash2, Flame, Clock } from "lucide-react"
import { MobileNav } from "./mobile-nav"
import { CreateHabitDialog } from "./create-habit-dialog"
import { useHabits } from "@/hooks/use-habits"
import { useAuth } from "./auth-provider"
import { EditHabitDialog } from "./edit-habit-dialog"
import type { Habit } from "@/types/habit" // Declare the Habit variable

export function HabitsPage() {
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [filterCategory, setFilterCategory] = useState("all")
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null)

  const { habits, loading, deleteHabit, updateHabit, getHabitStreak } = useHabits()
  const { signOut } = useAuth()

  const filteredHabits = habits.filter((habit) => {
    const matchesSearch = habit.name.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = filterCategory === "all" || habit.category === filterCategory
    return matchesSearch && matchesCategory
  })

  const categories = ["all", ...Array.from(new Set(habits.map((h) => h.category)))]

  const handleUpdate = async (habitData: Partial<Habit>) => {
    await updateHabit(habitData.id!, habitData)
    setEditingHabit(null)
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-md mx-auto bg-white dark:bg-gray-800 min-h-screen">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white p-6">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold">My Habits</h1>
            <div className="flex gap-2">
              <Button
                onClick={() => setShowCreateDialog(true)}
                size="sm"
                className="bg-white/20 hover:bg-white/30 text-white border-white/30"
              >
                <Plus className="h-4 w-4" />
              </Button>
              <Button onClick={signOut} size="sm" variant="ghost" className="text-white hover:bg-white/20">
                Sign Out
              </Button>
            </div>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-white/60" />
            <Input
              placeholder="Search habits..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-white/20 border-white/30 text-white placeholder:text-white/60"
            />
          </div>
        </div>

        {/* Category Filter */}
        <div className="p-4 border-b">
          <div className="flex gap-2 overflow-x-auto pb-2">
            {categories.map((category) => (
              <Button
                key={category}
                variant={filterCategory === category ? "default" : "outline"}
                size="sm"
                onClick={() => setFilterCategory(category)}
                className="whitespace-nowrap"
              >
                {category === "all" ? "All" : category.charAt(0).toUpperCase() + category.slice(1)}
              </Button>
            ))}
          </div>
        </div>

        {/* Habits List */}
        <div className="p-4 pb-20">
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-4">
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filteredHabits.length === 0 ? (
            <Card className="text-center py-8">
              <CardContent>
                <div className="text-4xl mb-4">🎯</div>
                <h3 className="font-medium mb-2">
                  {searchQuery || filterCategory !== "all" ? "No habits found" : "No habits yet"}
                </h3>
                <p className="text-sm text-muted-foreground mb-4">
                  {searchQuery || filterCategory !== "all"
                    ? "Try adjusting your search or filter"
                    : "Create your first habit to start building positive routines"}
                </p>
                {!searchQuery && filterCategory === "all" && (
                  <Button onClick={() => setShowCreateDialog(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Create Habit
                  </Button>
                )}
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {filteredHabits.map((habit) => {
                const streak = getHabitStreak(habit.id)
                return (
                  <Card key={habit.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-2xl">{habit.icon}</span>
                            <h3 className="font-medium">{habit.name}</h3>
                          </div>
                          {habit.description && (
                            <p className="text-sm text-muted-foreground mb-2">{habit.description}</p>
                          )}
                          <div className="flex items-center gap-2 text-sm">
                            <Badge variant="secondary">{habit.category}</Badge>
                            <div className="flex items-center gap-1 text-muted-foreground">
                              <Clock className="h-3 w-3" />
                              <span>{habit.frequency}</span>
                            </div>
                            {streak > 0 && (
                              <div className="flex items-center gap-1">
                                <Flame className="h-3 w-3 text-orange-500" />
                                <span className="text-orange-600 font-medium">{streak}</span>
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="flex gap-1 ml-4">
                          <Button size="sm" variant="ghost" onClick={() => setEditingHabit(habit)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => deleteHabit(habit.id)}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}
        </div>

        <MobileNav />
        <CreateHabitDialog open={showCreateDialog} onOpenChange={setShowCreateDialog} />
        <EditHabitDialog
          open={!!editingHabit}
          onOpenChange={(open) => !open && setEditingHabit(null)}
          habit={editingHabit}
          onSave={handleUpdate}
        />
      </div>
    </div>
  )
}
