"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BarChart3, Target, Share2, Trophy, Zap, Users, Calendar, Trash2 } from "lucide-react"
import { useTemplateAnalytics } from "@/hooks/use-template-analytics"
import { format, subDays, isAfter } from "date-fns"

export function AnalyticsDashboard() {
  const { analytics, loading, getTemplateRecommendations, getStyleAnalytics, clearAnalytics } = useTemplateAnalytics()

  const recommendations = getTemplateRecommendations()
  const styleAnalytics = getStyleAnalytics()

  // Calculate recent activity (last 7 days)
  const recentShares = analytics.shareEvents.filter((event) =>
    isAfter(new Date(event.timestamp), subDays(new Date(), 7)),
  )

  const getStyleColor = (style: string) => {
    switch (style) {
      case "achievement":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      case "motivational":
        return "bg-blue-100 text-blue-800 border-blue-200"
      case "casual":
        return "bg-green-100 text-green-800 border-green-200"
      case "humble":
        return "bg-purple-100 text-purple-800 border-purple-200"
      case "funny":
        return "bg-pink-100 text-pink-800 border-pink-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case "twitter":
        return "🐦"
      case "facebook":
        return "📘"
      case "whatsapp":
        return "💬"
      case "copy":
        return "📋"
      case "native":
        return "📱"
      default:
        return "🔗"
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-4">
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-2"></div>
              <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Overview Stats */}
      <div className="grid grid-cols-2 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <Share2 className="h-8 w-8 text-blue-500 mx-auto mb-2" />
            <div className="text-2xl font-bold">{analytics.totalShares}</div>
            <div className="text-sm text-muted-foreground">Total Shares</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Target className="h-8 w-8 text-green-500 mx-auto mb-2" />
            <div className="text-2xl font-bold">{analytics.successRate}%</div>
            <div className="text-sm text-muted-foreground">Success Rate</div>
          </CardContent>
        </Card>
      </div>

      {/* Recommendations */}
      {recommendations.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Zap className="h-5 w-5 text-yellow-500" />
              Insights & Recommendations
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {recommendations.map((rec, index) => (
              <div key={index} className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <span className="text-2xl">{rec.icon}</span>
                <div>
                  <h4 className="font-medium text-sm">{rec.title}</h4>
                  <p className="text-xs text-muted-foreground">{rec.description}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="templates" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="templates">Templates</TabsTrigger>
          <TabsTrigger value="styles">Styles</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
        </TabsList>

        {/* Template Analytics */}
        <TabsContent value="templates" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Template Performance
              </CardTitle>
            </CardHeader>
            <CardContent>
              {analytics.templates.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <BarChart3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No template usage data yet</p>
                  <p className="text-sm">Start sharing to see analytics!</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {analytics.templates
                    .sort((a, b) => b.usageCount - a.usageCount)
                    .slice(0, 10)
                    .map((template) => {
                      const successRate =
                        template.effectiveness.totalShares > 0
                          ? Math.round(
                              (template.effectiveness.successfulShares / template.effectiveness.totalShares) * 100,
                            )
                          : 0

                      return (
                        <div key={template.templateId} className="space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-sm">{template.templateName}</span>
                              <Badge variant="secondary" className={`text-xs ${getStyleColor(template.style)}`}>
                                {template.style}
                              </Badge>
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {template.usageCount} uses • {successRate}% success
                            </div>
                          </div>
                          <div className="space-y-1">
                            <Progress
                              value={
                                (template.usageCount / Math.max(...analytics.templates.map((t) => t.usageCount))) * 100
                              }
                              className="h-2"
                            />
                            <div className="flex justify-between text-xs text-muted-foreground">
                              <span>Last used: {format(new Date(template.lastUsed), "MMM d")}</span>
                              <span>{template.effectiveness.totalShares} shares</span>
                            </div>
                          </div>
                        </div>
                      )
                    })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Style Analytics */}
        <TabsContent value="styles" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Trophy className="h-5 w-5" />
                Style Performance
              </CardTitle>
            </CardHeader>
            <CardContent>
              {Object.keys(styleAnalytics).length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Trophy className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No style data available</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {Object.entries(styleAnalytics)
                    .sort(([, a], [, b]) => b.usage - a.usage)
                    .map(([style, stats]) => (
                      <div key={style} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Badge className={getStyleColor(style)}>{style}</Badge>
                          <div className="text-sm text-muted-foreground">
                            {stats.usage} uses • {stats.templates} templates
                          </div>
                        </div>
                        <Progress
                          value={(stats.usage / Math.max(...Object.values(styleAnalytics).map((s) => s.usage))) * 100}
                          className="h-2"
                        />
                        <div className="text-xs text-muted-foreground">
                          Effectiveness: {Math.round(stats.effectiveness * 100)}%
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Activity Timeline */}
        <TabsContent value="activity" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Recent Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              {recentShares.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No recent activity</p>
                  <p className="text-sm">Share some achievements to see your activity!</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {recentShares.slice(0, 20).map((event) => (
                    <div
                      key={event.id}
                      className={`flex items-center gap-3 p-3 rounded-lg border ${
                        event.success
                          ? "bg-green-50 border-green-200 dark:bg-green-950 dark:border-green-800"
                          : "bg-red-50 border-red-200 dark:bg-red-950 dark:border-red-800"
                      }`}
                    >
                      <span className="text-lg">{getPlatformIcon(event.platform)}</span>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-sm">{event.templateName}</span>
                          <Badge variant={event.success ? "default" : "destructive"} className="text-xs">
                            {event.success ? "Success" : "Failed"}
                          </Badge>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {event.habitData && `${event.habitData.name} • `}
                          {format(new Date(event.timestamp), "MMM d, h:mm a")} • {event.platform}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Platform Distribution */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Users className="h-5 w-5" />
                Platform Distribution
              </CardTitle>
            </CardHeader>
            <CardContent>
              {analytics.shareEvents.length === 0 ? (
                <div className="text-center py-4 text-muted-foreground">
                  <p className="text-sm">No platform data available</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {Object.entries(
                    analytics.shareEvents.reduce(
                      (acc, event) => {
                        acc[event.platform] = (acc[event.platform] || 0) + 1
                        return acc
                      },
                      {} as Record<string, number>,
                    ),
                  )
                    .sort(([, a], [, b]) => b - a)
                    .map(([platform, count]) => (
                      <div key={platform} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">{getPlatformIcon(platform)}</span>
                          <span className="capitalize font-medium">{platform}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Progress value={(count / analytics.shareEvents.length) * 100} className="w-20 h-2" />
                          <span className="text-sm text-muted-foreground w-8">{count}</span>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Clear Analytics */}
      {analytics.totalShares > 0 && (
        <Card className="border-red-200 dark:border-red-800">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-sm">Clear Analytics Data</h3>
                <p className="text-xs text-muted-foreground">This will permanently delete all analytics data</p>
              </div>
              <Button onClick={clearAnalytics} variant="destructive" size="sm" className="flex items-center gap-2">
                <Trash2 className="h-3 w-3" />
                Clear Data
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
