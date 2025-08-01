"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/components/auth-provider"
import { useToast } from "@/hooks/use-toast"
import type { Challenge } from "@/types/challenge"
import { startOfWeek, endOfWeek, startOfMonth, endOfMonth } from "date-fns"

// Demo challenges data
const DEMO_CHALLENGES: Challenge[] = [
  {
    id: "weekly-streak-master",
    title: "Streak Master",
    description: "Maintain a 7-day streak on any habit",
    icon: "🔥",
    type: "weekly",
    difficulty: "medium",
    target: 7,
    unit: "days",
    startDate: startOfWeek(new Date()).toISOString(),
    endDate: endOfWeek(new Date()).toISOString(),
    participants: 1247,
    status: "active",
    rewards: [
      { id: "r1", name: "Streak Champion Badge", points: 100, description: "Exclusive streak master badge" },
      { id: "r2", name: "2x XP Boost", points: 50, description: "24-hour XP multiplier" },
    ],
    rules: [
      "Complete at least one habit every day for 7 consecutive days",
      "Missing a day resets your progress",
      "Any habit counts towards the streak",
    ],
  },
  {
    id: "weekly-perfect-week",
    title: "Perfect Week",
    description: "Complete all your habits every day this week",
    icon: "⭐",
    type: "weekly",
    difficulty: "hard",
    target: 7,
    unit: "perfect days",
    startDate: startOfWeek(new Date()).toISOString(),
    endDate: endOfWeek(new Date()).toISOString(),
    participants: 892,
    status: "active",
    rewards: [
      { id: "r3", name: "Perfectionist Badge", points: 200, description: "Ultimate consistency badge" },
      { id: "r4", name: "Golden Theme", points: 150, description: "Exclusive golden UI theme" },
    ],
    rules: ["Complete 100% of your habits every day", "Must have at least 3 active habits", "No missed habits allowed"],
  },
  {
    id: "monthly-habit-explorer",
    title: "Habit Explorer",
    description: "Create and maintain 5 different habit categories",
    icon: "🌟",
    type: "monthly",
    difficulty: "easy",
    target: 5,
    unit: "categories",
    startDate: startOfMonth(new Date()).toISOString(),
    endDate: endOfMonth(new Date()).toISOString(),
    participants: 2156,
    status: "active",
    rewards: [
      { id: "r5", name: "Explorer Badge", points: 75, description: "Diversity champion badge" },
      { id: "r6", name: "Custom Icons Pack", points: 100, description: "50+ exclusive habit icons" },
    ],
    rules: [
      "Create habits in 5 different categories",
      "Complete each category habit at least 10 times",
      "Categories: Health, Productivity, Mindfulness, Fitness, Learning, Social",
    ],
  },
  {
    id: "monthly-consistency-king",
    title: "Consistency King",
    description: "Achieve 80% completion rate for the entire month",
    icon: "👑",
    type: "monthly",
    difficulty: "medium",
    target: 80,
    unit: "percent",
    startDate: startOfMonth(new Date()).toISOString(),
    endDate: endOfMonth(new Date()).toISOString(),
    participants: 1543,
    status: "active",
    rewards: [
      { id: "r7", name: "Consistency Crown", points: 300, description: "Royal consistency badge" },
      { id: "r8", name: "3x XP Boost", points: 200, description: "48-hour XP multiplier" },
    ],
    rules: [
      "Maintain 80% or higher completion rate",
      "Calculated daily across all active habits",
      "Must have at least 3 active habits throughout the month",
    ],
  },
]

// Demo leaderboard data
const DEMO_LEADERBOARD = [
  { id: "user1", name: "Alex Chen", totalPoints: 2450, weeklyPoints: 340, completedChallenges: 12 },
  { id: "user2", name: "Sarah Johnson", totalPoints: 2280, weeklyPoints: 290, completedChallenges: 11 },
  { id: "user3", name: "Mike Rodriguez", totalPoints: 2150, weeklyPoints: 275, completedChallenges: 10 },
  { id: "user4", name: "Emma Wilson", totalPoints: 1980, weeklyPoints: 250, completedChallenges: 9 },
  { id: "user5", name: "David Kim", totalPoints: 1850, weeklyPoints: 220, completedChallenges: 8 },
]

export function useChallenges() {
  const [challenges, setChallenges] = useState<Challenge[]>([])
  const [userProgress, setUserProgress] = useState<any>({})
  const [leaderboard, setLeaderboard] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()
  const { toast } = useToast()

  useEffect(() => {
    if (user) {
      loadChallenges()
    }
  }, [user])

  const loadChallenges = () => {
    try {
      // Load from localStorage or use demo data
      const storedProgress = localStorage.getItem("challenge-progress")
      const storedUserStats = localStorage.getItem("user-challenge-stats")

      const progress = storedProgress ? JSON.parse(storedProgress) : {}
      const userStats = storedUserStats
        ? JSON.parse(storedUserStats)
        : {
            totalPoints: 150,
            rank: 4,
            completedChallenges: 2,
            availableRewards: 1,
            claimedRewards: 3,
            challenges: {},
          }

      setChallenges(DEMO_CHALLENGES)
      setUserProgress({ ...userStats, challenges: progress })
      setLeaderboard(DEMO_LEADERBOARD)
    } catch (error) {
      setChallenges(DEMO_CHALLENGES)
      setUserProgress({
        totalPoints: 150,
        rank: 4,
        completedChallenges: 2,
        availableRewards: 1,
        claimedRewards: 3,
        challenges: {},
      })
      setLeaderboard(DEMO_LEADERBOARD)
    } finally {
      setLoading(false)
    }
  }

  const joinChallenge = async (challengeId: string) => {
    try {
      const challenge = challenges.find((c) => c.id === challengeId)
      if (!challenge) return

      const newProgress = {
        ...userProgress.challenges,
        [challengeId]: {
          joined: true,
          current: 0,
          completed: false,
          claimedRewards: [],
        },
      }

      const updatedUserProgress = {
        ...userProgress,
        challenges: newProgress,
      }

      setUserProgress(updatedUserProgress)
      localStorage.setItem("challenge-progress", JSON.stringify(newProgress))
      localStorage.setItem("user-challenge-stats", JSON.stringify(updatedUserProgress))

      // Update challenge participants
      const updatedChallenges = challenges.map((c) =>
        c.id === challengeId ? { ...c, participants: c.participants + 1 } : c,
      )
      setChallenges(updatedChallenges)

      toast({
        title: "Challenge Joined! 🎯",
        description: `You've joined "${challenge.title}". Good luck!`,
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to join challenge",
        variant: "destructive",
      })
    }
  }

  const claimReward = async (challengeId: string, rewardId: string) => {
    try {
      const challenge = challenges.find((c) => c.id === challengeId)
      const reward = challenge?.rewards.find((r) => r.id === rewardId)

      if (!challenge || !reward) return

      const updatedProgress = {
        ...userProgress.challenges,
        [challengeId]: {
          ...userProgress.challenges[challengeId],
          claimedRewards: [...(userProgress.challenges[challengeId]?.claimedRewards || []), rewardId],
        },
      }

      const updatedUserProgress = {
        ...userProgress,
        challenges: updatedProgress,
        totalPoints: userProgress.totalPoints + reward.points,
        availableRewards: userProgress.availableRewards + 1,
        claimedRewards: userProgress.claimedRewards + 1,
      }

      setUserProgress(updatedUserProgress)
      localStorage.setItem("challenge-progress", JSON.stringify(updatedProgress))
      localStorage.setItem("user-challenge-stats", JSON.stringify(updatedUserProgress))

      toast({
        title: "Reward Claimed! 🎁",
        description: `You earned "${reward.name}" and ${reward.points} points!`,
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to claim reward",
        variant: "destructive",
      })
    }
  }

  const updateChallengeProgress = (challengeId: string, progress: number) => {
    const challenge = challenges.find((c) => c.id === challengeId)
    if (!challenge || !userProgress.challenges[challengeId]) return

    const isCompleted = progress >= challenge.target
    const wasCompleted = userProgress.challenges[challengeId].completed

    const updatedProgress = {
      ...userProgress.challenges,
      [challengeId]: {
        ...userProgress.challenges[challengeId],
        current: progress,
        completed: isCompleted,
      },
    }

    const updatedUserProgress = {
      ...userProgress,
      challenges: updatedProgress,
      completedChallenges:
        isCompleted && !wasCompleted ? userProgress.completedChallenges + 1 : userProgress.completedChallenges,
    }

    setUserProgress(updatedUserProgress)
    localStorage.setItem("challenge-progress", JSON.stringify(updatedProgress))
    localStorage.setItem("user-challenge-stats", JSON.stringify(updatedUserProgress))

    if (isCompleted && !wasCompleted) {
      toast({
        title: "Challenge Completed! 🏆",
        description: `Congratulations! You completed "${challenge.title}"`,
      })
    }
  }

  return {
    challenges,
    userProgress,
    leaderboard,
    loading,
    joinChallenge,
    claimReward,
    updateChallengeProgress,
    refetch: loadChallenges,
  }
}
