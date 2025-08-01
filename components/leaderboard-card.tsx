"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Crown, Trophy, Medal, Award, Flame } from "lucide-react"

interface LeaderboardCardProps {
  leaderboard: any[]
  currentUser: any
}

export function LeaderboardCard({ leaderboard, currentUser }: LeaderboardCardProps) {
  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Crown className="h-4 w-4 text-yellow-500" />
      case 2:
        return <Trophy className="h-4 w-4 text-gray-400" />
      case 3:
        return <Medal className="h-4 w-4 text-orange-500" />
      default:
        return <Award className="h-4 w-4 text-gray-400" />
    }
  }

  const getRankColor = (rank: number) => {
    switch (rank) {
      case 1:
        return "bg-gradient-to-r from-yellow-400 to-yellow-600 text-white"
      case 2:
        return "bg-gradient-to-r from-gray-300 to-gray-500 text-white"
      case 3:
        return "bg-gradient-to-r from-orange-400 to-orange-600 text-white"
      default:
        return "bg-gray-100 dark:bg-gray-800"
    }
  }

  return (
    <div className="space-y-4">
      {/* Current User Rank */}
      <Card className="border-2 border-blue-200 dark:border-blue-800">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Flame className="h-4 w-4 text-blue-500" />
            Your Ranking
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-3">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${getRankColor(currentUser.rank || 999)}`}
            >
              #{currentUser.rank || "?"}
            </div>
            <Avatar>
              <AvatarFallback>{currentUser.name?.charAt(0) || "Y"}</AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <div className="font-medium">You</div>
              <div className="text-sm text-muted-foreground">{currentUser.totalPoints || 0} points</div>
            </div>
            <Badge variant="secondary">{currentUser.completedChallenges || 0} completed</Badge>
          </div>
        </CardContent>
      </Card>

      {/* Top Performers */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Trophy className="h-5 w-5 text-yellow-500" />
            Top Performers
          </CardTitle>
        </CardHeader>
        <CardContent>
          {leaderboard.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Trophy className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No rankings yet</p>
              <p className="text-sm">Complete challenges to appear on the leaderboard!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {leaderboard.slice(0, 10).map((user, index) => (
                <div
                  key={user.id}
                  className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${
                    user.id === currentUser.id
                      ? "bg-blue-50 dark:bg-blue-950 ring-1 ring-blue-200 dark:ring-blue-800"
                      : "hover:bg-gray-50 dark:hover:bg-gray-800"
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${getRankColor(index + 1)}`}
                  >
                    {index < 3 ? getRankIcon(index + 1) : `#${index + 1}`}
                  </div>
                  <Avatar>
                    <AvatarFallback>{user.name?.charAt(0) || "U"}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="font-medium flex items-center gap-2">
                      {user.name || `User ${user.id.slice(0, 6)}`}
                      {user.id === currentUser.id && (
                        <Badge variant="secondary" className="text-xs">
                          You
                        </Badge>
                      )}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {user.totalPoints} points • {user.completedChallenges} challenges
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium">{user.weeklyPoints}</div>
                    <div className="text-xs text-muted-foreground">this week</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Weekly Champions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            <Crown className="h-4 w-4 text-purple-500" />
            This Week's Champions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-3 text-center">
            {leaderboard.slice(0, 3).map((user, index) => (
              <div key={user.id} className="space-y-2">
                <div
                  className={`w-12 h-12 rounded-full mx-auto flex items-center justify-center ${getRankColor(index + 1)}`}
                >
                  {getRankIcon(index + 1)}
                </div>
                <div className="text-xs font-medium truncate">{user.name || `User ${user.id.slice(0, 6)}`}</div>
                <div className="text-xs text-muted-foreground">{user.weeklyPoints} pts</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
