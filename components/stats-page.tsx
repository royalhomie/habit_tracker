"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Target, Calendar, Flame, BarChart3, Award } from "lucide-react"
import { MobileNav } from "./mobile-nav"
import { useHabits } from "@/hooks/use-habits"
import { subDays, startOfWeek, endOfWeek, eachDayOfInterval, format, isToday } from "date-fns"

export function StatsPage() {
  const { habits, getCompletionsForDate, getHabitStreak, getTodayProgress } = useHabits()

  // Calculate weekly progress
  const weekStart = startOfWeek(new Date())
  const weekEnd = endOfWeek(new Date())
  const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd })

  const weeklyProgress = weekDays.map((day) => {
    const completions = getCompletionsForDate(day)
    const rate = habits.length > 0 ? (completions.length / habits.length) * 100 : 0
    return { day: format(day, "EEE"), rate, isToday: isToday(day) }
  })

  // Calculate overall stats
  const totalHabits = habits.length
  const todayProgress = getTodayProgress()
  const longestStreak = Math.max(...habits.map((h) => getHabitStreak(h.id)), 0)

  // Calculate completion rates for last 7 days
  const last7Days = Array.from({ length: 7 }, (_, i) => subDays(new Date(), i)).reverse()
  const weeklyCompletionRate =
    last7Days.reduce((acc, day) => {
      const completions = getCompletionsForDate(day)
      return acc + (habits.length > 0 ? (completions.length / habits.length) * 100 : 0)
    }, 0) / 7

  // Habit performance
  const habitStats = habits
    .map((habit) => ({
      ...habit,
      streak: getHabitStreak(habit.id),
      completionRate: 85, // This would be calculated from actual data
    }))
    .sort((a, b) => b.streak - a.streak)

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-md mx-auto bg-white dark:bg-gray-800 min-h-screen">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white p-6">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold">Statistics</h1>
            <BarChart3 className="h-6 w-6" />
          </div>

          <div className="text-center">
            <div className="text-3xl font-bold mb-1">{Math.round(todayProgress)}%</div>
            <div className="text-indigo-100">Today's Progress</div>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="p-4 -mt-4">
          <div className="grid grid-cols-2 gap-3 mb-6">
            <Card>
              <CardContent className="p-4 text-center">
                <div className="flex items-center justify-center mb-2">
                  <Flame className="h-5 w-5 text-orange-500" />
                </div>
                <div className="text-2xl font-bold">{longestStreak}</div>
                <div className="text-sm text-muted-foreground">Best Streak</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="flex items-center justify-center mb-2">
                  <Target className="h-5 w-5 text-blue-500" />
                </div>
                <div className="text-2xl font-bold">{totalHabits}</div>
                <div className="text-sm text-muted-foreground">Active Habits</div>
              </CardContent>
            </Card>
          </div>

          {/* Weekly Progress */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                This Week
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {weeklyProgress.map(({ day, rate, isToday: dayIsToday }) => (
                  <div key={day} className="flex items-center gap-3">
                    <div
                      className={`w-8 text-sm font-medium ${dayIsToday ? "text-indigo-600" : "text-muted-foreground"}`}
                    >
                      {day}
                    </div>
                    <div className="flex-1">
                      <Progress value={rate} className="h-2" />
                    </div>
                    <div className="w-12 text-sm text-right">{Math.round(rate)}%</div>
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Weekly Average</span>
                  <span className="font-medium">{Math.round(weeklyCompletionRate)}%</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Habit Performance */}
          <Card className="mb-20">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Award className="h-5 w-5" />
                Habit Performance
              </CardTitle>
            </CardHeader>
            <CardContent>
              {habitStats.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Target className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No habits to analyze yet</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {habitStats.map((habit) => (
                    <div key={habit.id} className="flex items-center gap-3">
                      <span className="text-2xl">{habit.icon}</span>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-medium text-sm">{habit.name}</span>
                          <div className="flex items-center gap-2">
                            {habit.streak > 0 && (
                              <div className="flex items-center gap-1">
                                <Flame className="h-3 w-3 text-orange-500" />
                                <span className="text-xs font-medium text-orange-600">{habit.streak}</span>
                              </div>
                            )}
                            <Badge variant="secondary" className="text-xs">
                              {habit.category}
                            </Badge>
                          </div>
                        </div>
                        <Progress value={habit.completionRate} className="h-1.5" />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <MobileNav />
      </div>
    </div>
  )
}
