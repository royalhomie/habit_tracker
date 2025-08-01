"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Trophy, Calendar, Target, Users, Gift, Clock, CheckCircle2 } from "lucide-react"
import { format, differenceInDays } from "date-fns"
import type { Challenge, ChallengeProgress } from "@/types/challenge"

interface ChallengeCardProps {
  challenge: Challenge
  userProgress?: ChallengeProgress
  onJoin: () => void
  onClaimReward: (reward: any) => void
}

export function ChallengeCard({ challenge, userProgress, onJoin, onClaimReward }: ChallengeCardProps) {
  const [isExpanded, setIsExpanded] = useState(false)

  const isJoined = !!userProgress
  const isCompleted = userProgress?.completed || false
  const progressPercentage = userProgress ? (userProgress.current / challenge.target) * 100 : 0
  const daysLeft = differenceInDays(new Date(challenge.endDate), new Date())

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "easy":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
      case "medium":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300"
      case "hard":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300"
    }
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case "weekly":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300"
      case "monthly":
        return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300"
    }
  }

  return (
    <Card
      className={`transition-all duration-300 cursor-pointer ${
        isCompleted
          ? "ring-2 ring-yellow-500 bg-yellow-50 dark:bg-yellow-950"
          : isJoined
            ? "ring-2 ring-blue-500 bg-blue-50 dark:bg-blue-950"
            : "hover:shadow-lg hover:scale-[1.02]"
      }`}
      onClick={() => setIsExpanded(!isExpanded)}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="text-3xl">{challenge.icon}</div>
            <div>
              <CardTitle className="text-lg">{challenge.title}</CardTitle>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="secondary" className={getTypeColor(challenge.type)}>
                  {challenge.type}
                </Badge>
                <Badge variant="secondary" className={getDifficultyColor(challenge.difficulty)}>
                  {challenge.difficulty}
                </Badge>
              </div>
            </div>
          </div>
          {isCompleted && (
            <div className="flex items-center gap-1 text-yellow-600">
              <Trophy className="h-4 w-4" />
              <span className="text-sm font-medium">Complete!</span>
            </div>
          )}
        </div>
      </CardHeader>

      <CardContent>
        <p className="text-sm text-muted-foreground mb-4">{challenge.description}</p>

        {/* Progress */}
        {isJoined && (
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Progress</span>
              <span className="text-sm text-muted-foreground">
                {userProgress?.current || 0} / {challenge.target}
              </span>
            </div>
            <Progress value={progressPercentage} className="h-2" />
            {progressPercentage >= 100 && (
              <div className="text-xs text-green-600 mt-1 flex items-center gap-1">
                <CheckCircle2 className="h-3 w-3" />
                Target achieved!
              </div>
            )}
          </div>
        )}

        {/* Challenge Details */}
        <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
          <div className="flex items-center gap-2">
            <Target className="h-4 w-4 text-blue-500" />
            <span>
              {challenge.target} {challenge.unit}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-green-500" />
            <span>{challenge.participants} joined</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-purple-500" />
            <span>{daysLeft}d left</span>
          </div>
          <div className="flex items-center gap-2">
            <Gift className="h-4 w-4 text-orange-500" />
            <span>{challenge.rewards.length} rewards</span>
          </div>
        </div>

        {/* Expanded Content */}
        {isExpanded && (
          <div className="border-t pt-4 animate-in slide-in-from-top-2 duration-200">
            {/* Rewards Preview */}
            <div className="mb-4">
              <h4 className="font-medium mb-2 flex items-center gap-2">
                <Gift className="h-4 w-4" />
                Rewards
              </h4>
              <div className="grid grid-cols-2 gap-2">
                {challenge.rewards.map((reward, index) => (
                  <div key={index} className="p-2 bg-gray-50 dark:bg-gray-800 rounded text-xs">
                    <div className="font-medium">{reward.name}</div>
                    <div className="text-muted-foreground">{reward.points} pts</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Challenge Rules */}
            <div className="mb-4">
              <h4 className="font-medium mb-2">Rules</h4>
              <ul className="text-xs text-muted-foreground space-y-1">
                {challenge.rules.map((rule, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-blue-500 mt-0.5">•</span>
                    {rule}
                  </li>
                ))}
              </ul>
            </div>

            {/* Time Period */}
            <div className="text-xs text-muted-foreground">
              <div className="flex items-center gap-2 mb-1">
                <Clock className="h-3 w-3" />
                <span>
                  {format(new Date(challenge.startDate), "MMM d")} - {format(new Date(challenge.endDate), "MMM d")}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-2 mt-4">
          {!isJoined ? (
            <Button
              onClick={(e) => {
                e.stopPropagation()
                onJoin()
              }}
              className="flex-1"
            >
              Join Challenge
            </Button>
          ) : isCompleted ? (
            <div className="flex gap-2 flex-1">
              {challenge.rewards.map((reward, index) => (
                <Button
                  key={index}
                  onClick={(e) => {
                    e.stopPropagation()
                    onClaimReward(reward)
                  }}
                  variant="outline"
                  size="sm"
                  className="flex-1 bg-yellow-50 hover:bg-yellow-100 border-yellow-200"
                  disabled={userProgress?.claimedRewards?.includes(reward.id)}
                >
                  {userProgress?.claimedRewards?.includes(reward.id) ? (
                    <>
                      <CheckCircle2 className="h-3 w-3 mr-1" />
                      Claimed
                    </>
                  ) : (
                    <>
                      <Gift className="h-3 w-3 mr-1" />
                      Claim
                    </>
                  )}
                </Button>
              ))}
            </div>
          ) : (
            <div className="flex-1 text-center text-sm text-muted-foreground py-2">
              Keep going! {Math.max(0, challenge.target - (userProgress?.current || 0))} more to go
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
