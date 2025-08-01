"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ChevronLeft, ChevronRight, CalendarIcon } from "lucide-react"
import { MobileNav } from "./mobile-nav"
import { useHabits } from "@/hooks/use-habits"
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  addMonths,
  subMonths,
  isToday,
  isSameMonth,
} from "date-fns"

export function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date())
  const { habits, getCompletionsForDate } = useHabits()

  const monthStart = startOfMonth(currentDate)
  const monthEnd = endOfMonth(currentDate)
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd })

  const previousMonth = () => setCurrentDate(subMonths(currentDate, 1))
  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1))

  const getCompletionRate = (date: Date) => {
    const completions = getCompletionsForDate(date)
    if (habits.length === 0) return 0
    return (completions.length / habits.length) * 100
  }

  const getCompletionColor = (rate: number) => {
    if (rate === 0) return "bg-gray-100 dark:bg-gray-800"
    if (rate < 50) return "bg-red-100 dark:bg-red-900"
    if (rate < 80) return "bg-yellow-100 dark:bg-yellow-900"
    return "bg-green-100 dark:bg-green-900"
  }

  const getCompletionTextColor = (rate: number) => {
    if (rate === 0) return "text-gray-400"
    if (rate < 50) return "text-red-600 dark:text-red-400"
    if (rate < 80) return "text-yellow-600 dark:text-yellow-400"
    return "text-green-600 dark:text-green-400"
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-md mx-auto bg-white dark:bg-gray-800 min-h-screen">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white p-6">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold">Calendar</h1>
            <CalendarIcon className="h-6 w-6" />
          </div>

          {/* Month Navigation */}
          <div className="flex items-center justify-between">
            <Button onClick={previousMonth} size="sm" variant="ghost" className="text-white hover:bg-white/20">
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <h2 className="text-lg font-semibold">{format(currentDate, "MMMM yyyy")}</h2>
            <Button onClick={nextMonth} size="sm" variant="ghost" className="text-white hover:bg-white/20">
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Calendar Grid */}
        <div className="p-4 pb-20">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Habit Completion</CardTitle>
            </CardHeader>
            <CardContent>
              {/* Day Headers */}
              <div className="grid grid-cols-7 gap-1 mb-2">
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                  <div key={day} className="text-center text-xs font-medium text-muted-foreground p-2">
                    {day}
                  </div>
                ))}
              </div>

              {/* Calendar Days */}
              <div className="grid grid-cols-7 gap-1">
                {days.map((day) => {
                  const completionRate = getCompletionRate(day)
                  const completions = getCompletionsForDate(day)
                  const isCurrentMonth = isSameMonth(day, currentDate)

                  return (
                    <div
                      key={day.toISOString()}
                      className={`
                        aspect-square p-1 rounded-lg text-center text-sm relative
                        ${getCompletionColor(completionRate)}
                        ${isToday(day) ? "ring-2 ring-indigo-500" : ""}
                        ${!isCurrentMonth ? "opacity-30" : ""}
                      `}
                    >
                      <div className={`font-medium ${getCompletionTextColor(completionRate)}`}>{format(day, "d")}</div>
                      {completions.length > 0 && (
                        <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2">
                          <div className="w-1 h-1 bg-current rounded-full"></div>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>

              {/* Legend */}
              <div className="mt-4 pt-4 border-t">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Less</span>
                  <div className="flex gap-1">
                    <div className="w-3 h-3 rounded bg-gray-100 dark:bg-gray-800"></div>
                    <div className="w-3 h-3 rounded bg-red-100 dark:bg-red-900"></div>
                    <div className="w-3 h-3 rounded bg-yellow-100 dark:bg-yellow-900"></div>
                    <div className="w-3 h-3 rounded bg-green-100 dark:bg-green-900"></div>
                  </div>
                  <span>More</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Today's Summary */}
          {isToday(currentDate) && (
            <Card className="mt-4">
              <CardHeader>
                <CardTitle className="text-lg">Today's Progress</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {habits.map((habit) => {
                    const isCompleted = getCompletionsForDate(new Date()).some((c) => c.habit_id === habit.id)
                    return (
                      <div key={habit.id} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">{habit.icon}</span>
                          <span className="text-sm">{habit.name}</span>
                        </div>
                        <Badge variant={isCompleted ? "default" : "secondary"}>
                          {isCompleted ? "Done" : "Pending"}
                        </Badge>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <MobileNav />
      </div>
    </div>
  )
}
