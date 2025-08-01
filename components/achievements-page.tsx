"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Award, Trophy, Star, Target, Flame, Calendar } from "lucide-react"
import { MobileNav } from "./mobile-nav"
import { useHabits } from "@/hooks/use-habits"

interface Achievement {
  id: string
  title: string
  description: string
  icon: string
  category: "streak" | "completion" | "consistency" | "milestone"
  requirement: number
  progress: number
  unlocked: boolean
  unlockedAt?: Date
}

export function AchievementsPage() {
  const { habits, getHabitStreak, getTodayProgress } = useHabits()

  const longestStreak = Math.max(...habits.map((h) => getHabitStreak(h.id)), 0)
  const totalHabits = habits.length
  const todayProgress = getTodayProgress()

  // Define achievements
  const achievements: Achievement[] = [
    {
      id: "first-habit",
      title: "Getting Started",
      description: "Create your first habit",
      icon: "🌱",
      category: "milestone",
      requirement: 1,
      progress: totalHabits,
      unlocked: totalHabits >= 1,
    },
    {
      id: "habit-collector",
      title: "Habit Collector",
      description: "Create 5 different habits",
      icon: "📚",
      category: "milestone",
      requirement: 5,
      progress: totalHabits,
      unlocked: totalHabits >= 5,
    },
    {
      id: "perfect-day",
      title: "Perfect Day",
      description: "Complete all habits in a single day",
      icon: "⭐",
      category: "completion",
      requirement: 100,
      progress: todayProgress,
      unlocked: todayProgress >= 100,
    },
    {
      id: "week-warrior",
      title: "Week Warrior",
      description: "Maintain a 7-day streak",
      icon: "🔥",
      category: "streak",
      requirement: 7,
      progress: longestStreak,
      unlocked: longestStreak >= 7,
    },
    {
      id: "streak-master",
      title: "Streak Master",
      description: "Achieve a 30-day streak",
      icon: "🏆",
      category: "streak",
      requirement: 30,
      progress: longestStreak,
      unlocked: longestStreak >= 30,
    },
    {
      id: "consistency-king",
      title: "Consistency King",
      description: "Maintain a 100-day streak",
      icon: "👑",
      category: "streak",
      requirement: 100,
      progress: longestStreak,
      unlocked: longestStreak >= 100,
    },
    {
      id: "habit-master",
      title: "Habit Master",
      description: "Create 10 different habits",
      icon: "🎯",
      category: "milestone",
      requirement: 10,
      progress: totalHabits,
      unlocked: totalHabits >= 10,
    },
    {
      id: "dedication",
      title: "Dedication",
      description: "Complete 100 total check-ins",
      icon: "💪",
      category: "completion",
      requirement: 100,
      progress: 45, // This would be calculated from actual data
      unlocked: false,
    },
  ]

  const unlockedAchievements = achievements.filter((a) => a.unlocked)
  const lockedAchievements = achievements.filter((a) => !a.unlocked)

  const getCategoryIcon = (category: Achievement["category"]) => {
    switch (category) {
      case "streak":
        return <Flame className="h-4 w-4 text-orange-500" />
      case "completion":
        return <Target className="h-4 w-4 text-green-500" />
      case "consistency":
        return <Calendar className="h-4 w-4 text-blue-500" />
      case "milestone":
        return <Star className="h-4 w-4 text-purple-500" />
    }
  }

  const getCategoryColor = (category: Achievement["category"]) => {
    switch (category) {
      case "streak":
        return "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300"
      case "completion":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
      case "consistency":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300"
      case "milestone":
        return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300"
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-md mx-auto bg-white dark:bg-gray-800 min-h-screen">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white p-6">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold">Achievements</h1>
            <Award className="h-6 w-6" />
          </div>

          <div className="text-center">
            <div className="text-3xl font-bold mb-1">{unlockedAchievements.length}</div>
            <div className="text-indigo-100">Achievements Unlocked</div>
          </div>
        </div>

        {/* Achievement Stats */}
        <div className="p-4 -mt-4">
          <div className="grid grid-cols-3 gap-3 mb-6">
            <Card>
              <CardContent className="p-3 text-center">
                <Trophy className="h-5 w-5 text-yellow-500 mx-auto mb-1" />
                <div className="text-lg font-bold">{unlockedAchievements.length}</div>
                <div className="text-xs text-muted-foreground">Unlocked</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-3 text-center">
                <Target className="h-5 w-5 text-blue-500 mx-auto mb-1" />
                <div className="text-lg font-bold">{achievements.length}</div>
                <div className="text-xs text-muted-foreground">Total</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-3 text-center">
                <Star className="h-5 w-5 text-purple-500 mx-auto mb-1" />
                <div className="text-lg font-bold">
                  {Math.round((unlockedAchievements.length / achievements.length) * 100)}%
                </div>
                <div className="text-xs text-muted-foreground">Complete</div>
              </CardContent>
            </Card>
          </div>

          {/* Unlocked Achievements */}
          {unlockedAchievements.length > 0 && (
            <div className="mb-6">
              <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <Trophy className="h-5 w-5 text-yellow-500" />
                Unlocked
              </h2>
              <div className="space-y-3">
                {unlockedAchievements.map((achievement) => (
                  <Card
                    key={achievement.id}
                    className="bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-950 dark:to-orange-950 border-yellow-200 dark:border-yellow-800"
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <div className="text-3xl">{achievement.icon}</div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold text-yellow-800 dark:text-yellow-200">{achievement.title}</h3>
                            <Badge className={getCategoryColor(achievement.category)}>
                              {getCategoryIcon(achievement.category)}
                            </Badge>
                          </div>
                          <p className="text-sm text-yellow-700 dark:text-yellow-300 mb-2">{achievement.description}</p>
                          <div className="flex items-center gap-2 text-xs text-yellow-600 dark:text-yellow-400">
                            <span>✓ Completed</span>
                            {achievement.unlockedAt && <span>• {achievement.unlockedAt.toLocaleDateString()}</span>}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Locked Achievements */}
          <div className="mb-20">
            <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <Target className="h-5 w-5 text-muted-foreground" />
              In Progress
            </h2>
            <div className="space-y-3">
              {lockedAchievements.map((achievement) => (
                <Card key={achievement.id} className="opacity-75">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className="text-3xl grayscale">{achievement.icon}</div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-muted-foreground">{achievement.title}</h3>
                          <Badge variant="secondary" className={getCategoryColor(achievement.category)}>
                            {getCategoryIcon(achievement.category)}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">{achievement.description}</p>
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-muted-foreground">Progress</span>
                            <span className="font-medium">
                              {Math.min(achievement.progress, achievement.requirement)}/{achievement.requirement}
                            </span>
                          </div>
                          <Progress value={(achievement.progress / achievement.requirement) * 100} className="h-1.5" />
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>

        <MobileNav />
      </div>
    </div>
  )
}
