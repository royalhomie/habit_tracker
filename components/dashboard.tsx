"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Target, Plus, CheckCircle2, Flame } from "lucide-react"
import { MobileNav } from "./mobile-nav"
import { HabitCheckIn } from "./habit-check-in"
import { CreateHabitDialog } from "./create-habit-dialog"
import { useHabits } from "@/hooks/use-habits"
import { format, isToday } from "date-fns"

export function Dashboard() {
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const { habits, loading, checkInHabit, getHabitStreak, getTodayProgress } = useHabits()

  const todayProgress = getTodayProgress()
  const totalHabits = habits.length
  const completedToday = habits.filter((habit) =>
    habit.completions?.some((c) => isToday(new Date(c.completed_at))),
  ).length

  const longestStreak = Math.max(...habits.map((h) => getHabitStreak(h.id)), 0)

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-md mx-auto bg-white dark:bg-gray-800 min-h-screen">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white p-6 pb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold">Good {getGreeting()}!</h1>
              <p className="text-indigo-100">{format(new Date(), "EEEE, MMMM d")}</p>
            </div>
            <Button
              onClick={() => setShowCreateDialog(true)}
              size="sm"
              className="bg-white/20 hover:bg-white/30 text-white border-white/30"
            >
              <Plus className="h-4 w-4 mr-1" />
              Add
            </Button>
          </div>

          {/* Progress Overview */}
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-indigo-100">Today's Progress</span>
              <span className="text-sm font-medium">
                {completedToday}/{totalHabits}
              </span>
            </div>
            <Progress value={todayProgress} className="h-2 bg-white/20" />
          </div>
        </div>

        {/* Stats Cards */}
        <div className="px-4 -mt-4 mb-6">
          <div className="grid grid-cols-3 gap-3">
            <Card className="text-center">
              <CardContent className="p-3">
                <div className="flex items-center justify-center mb-1">
                  <Flame className="h-5 w-5 text-orange-500" />
                </div>
                <div className="text-lg font-bold">{longestStreak}</div>
                <div className="text-xs text-muted-foreground">Best Streak</div>
              </CardContent>
            </Card>
            <Card className="text-center">
              <CardContent className="p-3">
                <div className="flex items-center justify-center mb-1">
                  <Target className="h-5 w-5 text-blue-500" />
                </div>
                <div className="text-lg font-bold">{totalHabits}</div>
                <div className="text-xs text-muted-foreground">Active Habits</div>
              </CardContent>
            </Card>
            <Card className="text-center">
              <CardContent className="p-3">
                <div className="flex items-center justify-center mb-1">
                  <CheckCircle2 className="h-5 w-5 text-green-500" />
                </div>
                <div className="text-lg font-bold">{completedToday}</div>
                <div className="text-xs text-muted-foreground">Completed</div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Today's Habits */}
        <div className="px-4 pb-20">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Today's Habits</h2>
            <Badge variant="secondary" className="text-xs">
              {completedToday}/{totalHabits}
            </Badge>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-4">
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : habits.length === 0 ? (
            <Card className="text-center py-8">
              <CardContent>
                <Target className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="font-medium mb-2">No habits yet</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Create your first habit to start building positive routines
                </p>
                <Button onClick={() => setShowCreateDialog(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Habit
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {habits.map((habit) => (
                <HabitCheckIn
                  key={habit.id}
                  habit={habit}
                  onCheckIn={() => checkInHabit(habit.id)}
                  streak={getHabitStreak(habit.id)}
                />
              ))}
            </div>
          )}
        </div>

        <MobileNav />
        <CreateHabitDialog open={showCreateDialog} onOpenChange={setShowCreateDialog} />
      </div>
    </div>
  )
}

function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return "morning"
  if (hour < 17) return "afternoon"
  return "evening"
}
