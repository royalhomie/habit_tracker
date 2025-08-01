"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Trophy, Calendar, Star, Gift, Clock, Award, Zap, Crown } from "lucide-react"
import { MobileNav } from "./mobile-nav"
import { useHabits } from "@/hooks/use-habits"
import { useChallenges } from "@/hooks/use-challenges"
import { ChallengeCard } from "./challenge-card"
import { RewardModal } from "./reward-modal"
import { LeaderboardCard } from "./leaderboard-card"
import { format } from "date-fns"
import { ShareModal } from "./share-modal"
import { toast } from "sonner"

export function ChallengesPage() {
  const [selectedReward, setSelectedReward] = useState<any>(null)
  const { habits, getHabitStreak } = useHabits()
  const { challenges, userProgress, leaderboard, joinChallenge, claimReward, loading } = useChallenges()

  const activeChallenges = challenges.filter((c) => c.status === "active")
  const completedChallenges = challenges.filter((c) => c.status === "completed")
  const upcomingChallenges = challenges.filter((c) => c.status === "upcoming")

  // Add state for share modal
  const [shareModalOpen, setShareModalOpen] = useState(false)
  const [shareData, setShareData] = useState({ text: "", url: "" })

  // Add improved share handling function
  const handleShareChallenge = async (challenge: any) => {
    const shareText = `🏆 I just completed the "${challenge.title}" challenge on HabitFlow! ${challenge.icon}`

    if (navigator.share) {
      try {
        const shareData = {
          title: "HabitFlow Challenge Complete",
          text: shareText,
          url: window.location.href,
        }

        if (navigator.canShare && !navigator.canShare(shareData)) {
          throw new Error("Cannot share this data")
        }

        await navigator.share(shareData)
        toast({
          title: "Shared successfully! 🎉",
          description: "Your challenge completion has been shared!",
        })
      } catch (error) {
        if (error.name !== "AbortError") {
          setShareData({ text: shareText, url: window.location.href })
          setShareModalOpen(true)
        }
      }
    } else {
      setShareData({ text: shareText, url: window.location.href })
      setShareModalOpen(true)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="max-w-md mx-auto bg-white dark:bg-gray-800 min-h-screen">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 text-white p-6">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Trophy className="h-6 w-6" />
              Challenges
            </h1>
            <div className="flex items-center gap-2">
              <Badge className="bg-white/20 text-white border-white/30">
                <Crown className="h-3 w-3 mr-1" />
                Rank #{userProgress.rank || "N/A"}
              </Badge>
            </div>
          </div>

          {/* Challenge Points */}
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-purple-100">Challenge Points</span>
              <div className="flex items-center gap-1">
                <Zap className="h-4 w-4 text-yellow-300" />
                <span className="font-bold">{userProgress.totalPoints || 0}</span>
              </div>
            </div>
            <div className="text-xs text-purple-200">
              {activeChallenges.length} active • {completedChallenges.length} completed
            </div>
          </div>
        </div>

        {/* Challenge Tabs */}
        <div className="p-4 pb-20">
          <Tabs defaultValue="active" className="w-full">
            <TabsList className="grid w-full grid-cols-3 mb-6">
              <TabsTrigger value="active" className="text-xs">
                Active ({activeChallenges.length})
              </TabsTrigger>
              <TabsTrigger value="leaderboard" className="text-xs">
                Leaderboard
              </TabsTrigger>
              <TabsTrigger value="rewards" className="text-xs">
                Rewards
              </TabsTrigger>
            </TabsList>

            {/* Active Challenges */}
            <TabsContent value="active" className="space-y-4">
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
              ) : activeChallenges.length === 0 ? (
                <Card className="text-center py-8">
                  <CardContent>
                    <Trophy className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="font-medium mb-2">No active challenges</h3>
                    <p className="text-sm text-muted-foreground">New challenges start every week!</p>
                  </CardContent>
                </Card>
              ) : (
                <>
                  {activeChallenges.map((challenge) => (
                    <ChallengeCard
                      key={challenge.id}
                      challenge={challenge}
                      userProgress={userProgress.challenges?.[challenge.id]}
                      onJoin={() => joinChallenge(challenge.id)}
                      onClaimReward={(reward) => {
                        setSelectedReward(reward)
                        claimReward(challenge.id, reward.id)
                      }}
                      onShare={() => handleShareChallenge(challenge)}
                    />
                  ))}
                </>
              )}

              {/* Upcoming Challenges Preview */}
              {upcomingChallenges.length > 0 && (
                <div className="mt-8">
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Clock className="h-5 w-5 text-blue-500" />
                    Coming Soon
                  </h3>
                  <div className="space-y-3">
                    {upcomingChallenges.slice(0, 2).map((challenge) => (
                      <Card key={challenge.id} className="opacity-75 border-dashed">
                        <CardContent className="p-4">
                          <div className="flex items-start gap-3">
                            <div className="text-2xl">{challenge.icon}</div>
                            <div className="flex-1">
                              <h4 className="font-medium">{challenge.title}</h4>
                              <p className="text-sm text-muted-foreground mb-2">{challenge.description}</p>
                              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                <Calendar className="h-3 w-3" />
                                <span>Starts {format(new Date(challenge.startDate), "MMM d")}</span>
                                <Badge variant="outline" className="text-xs">
                                  {challenge.type}
                                </Badge>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}
            </TabsContent>

            {/* Leaderboard */}
            <TabsContent value="leaderboard">
              <LeaderboardCard leaderboard={leaderboard} currentUser={userProgress} />
            </TabsContent>

            {/* Rewards */}
            <TabsContent value="rewards" className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                {/* Available Rewards */}
                <Card className="text-center">
                  <CardContent className="p-4">
                    <Gift className="h-8 w-8 text-purple-500 mx-auto mb-2" />
                    <div className="text-lg font-bold">{userProgress.availableRewards || 0}</div>
                    <div className="text-xs text-muted-foreground">Available</div>
                  </CardContent>
                </Card>

                {/* Claimed Rewards */}
                <Card className="text-center">
                  <CardContent className="p-4">
                    <Award className="h-8 w-8 text-yellow-500 mx-auto mb-2" />
                    <div className="text-lg font-bold">{userProgress.claimedRewards || 0}</div>
                    <div className="text-xs text-muted-foreground">Claimed</div>
                  </CardContent>
                </Card>
              </div>

              {/* Reward Categories */}
              <div className="space-y-4">
                <h3 className="font-semibold">Reward Store</h3>

                {/* XP Boosters */}
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Zap className="h-4 w-4 text-yellow-500" />
                      XP Boosters
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-800 rounded">
                      <div>
                        <div className="font-medium text-sm">2x XP Boost</div>
                        <div className="text-xs text-muted-foreground">24 hours</div>
                      </div>
                      <Button size="sm" variant="outline" disabled={userProgress.availableRewards < 1}>
                        50 pts
                      </Button>
                    </div>
                    <div className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-800 rounded">
                      <div>
                        <div className="font-medium text-sm">3x XP Boost</div>
                        <div className="text-xs text-muted-foreground">12 hours</div>
                      </div>
                      <Button size="sm" variant="outline" disabled={userProgress.availableRewards < 2}>
                        100 pts
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Cosmetic Rewards */}
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Star className="h-4 w-4 text-pink-500" />
                      Themes & Icons
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-800 rounded">
                      <div>
                        <div className="font-medium text-sm">Golden Theme</div>
                        <div className="text-xs text-muted-foreground">Exclusive gold UI</div>
                      </div>
                      <Button size="sm" variant="outline" disabled={userProgress.availableRewards < 3}>
                        150 pts
                      </Button>
                    </div>
                    <div className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-800 rounded">
                      <div>
                        <div className="font-medium text-sm">Custom Icons</div>
                        <div className="text-xs text-muted-foreground">50+ new habit icons</div>
                      </div>
                      <Button size="sm" variant="outline" disabled={userProgress.availableRewards < 2}>
                        100 pts
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        <MobileNav />
        <RewardModal reward={selectedReward} onClose={() => setSelectedReward(null)} />
        <ShareModal
          open={shareModalOpen}
          onOpenChange={setShareModalOpen}
          shareText={shareData.text}
          shareUrl={shareData.url}
        />
      </div>
    </div>
  )
}
