"use client"

import { useState, useEffect } from "react"
import { useToast } from "@/hooks/use-toast"

interface TemplateUsage {
  templateId: string
  templateName: string
  usageCount: number
  lastUsed: string
  style: string
  effectiveness: {
    totalShares: number
    successfulShares: number
    failedShares: number
    socialPlatforms: {
      twitter: number
      facebook: number
      whatsapp: number
      copy: number
      native: number
    }
  }
}

interface ShareEvent {
  id: string
  templateId: string
  templateName: string
  platform: string
  success: boolean
  timestamp: string
  habitData?: {
    name: string
    category: string
    streak: number
  }
}

interface AnalyticsData {
  templates: TemplateUsage[]
  shareEvents: ShareEvent[]
  totalShares: number
  successRate: number
  mostPopularTemplate: string
  mostEffectiveTemplate: string
  preferredPlatform: string
  lastUpdated: string
}

export function useTemplateAnalytics() {
  const [analytics, setAnalytics] = useState<AnalyticsData>({
    templates: [],
    shareEvents: [],
    totalShares: 0,
    successRate: 0,
    mostPopularTemplate: "",
    mostEffectiveTemplate: "",
    preferredPlatform: "",
    lastUpdated: new Date().toISOString(),
  })
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()

  // Load analytics data from localStorage
  useEffect(() => {
    loadAnalytics()
  }, [])

  const loadAnalytics = () => {
    try {
      const stored = localStorage.getItem("template-analytics")
      if (stored) {
        const data = JSON.parse(stored)
        setAnalytics(data)
      }
    } catch (error) {
      console.error("Failed to load analytics:", error)
    } finally {
      setLoading(false)
    }
  }

  const saveAnalytics = (data: AnalyticsData) => {
    try {
      localStorage.setItem("template-analytics", JSON.stringify(data))
      setAnalytics(data)
    } catch (error) {
      console.error("Failed to save analytics:", error)
    }
  }

  const trackTemplateUsage = (templateId: string, templateName: string, style: string) => {
    const updatedTemplates = [...analytics.templates]
    const existingIndex = updatedTemplates.findIndex((t) => t.templateId === templateId)

    if (existingIndex >= 0) {
      updatedTemplates[existingIndex] = {
        ...updatedTemplates[existingIndex],
        usageCount: updatedTemplates[existingIndex].usageCount + 1,
        lastUsed: new Date().toISOString(),
      }
    } else {
      updatedTemplates.push({
        templateId,
        templateName,
        usageCount: 1,
        lastUsed: new Date().toISOString(),
        style,
        effectiveness: {
          totalShares: 0,
          successfulShares: 0,
          failedShares: 0,
          socialPlatforms: {
            twitter: 0,
            facebook: 0,
            whatsapp: 0,
            copy: 0,
            native: 0,
          },
        },
      })
    }

    const updatedAnalytics = {
      ...analytics,
      templates: updatedTemplates,
      lastUpdated: new Date().toISOString(),
    }

    saveAnalytics(updatedAnalytics)
  }

  const trackShareEvent = (
    templateId: string,
    templateName: string,
    platform: string,
    success: boolean,
    habitData?: any,
  ) => {
    const shareEvent: ShareEvent = {
      id: Date.now().toString(),
      templateId,
      templateName,
      platform,
      success,
      timestamp: new Date().toISOString(),
      habitData,
    }

    // Update template effectiveness
    const updatedTemplates = analytics.templates.map((template) => {
      if (template.templateId === templateId) {
        const updatedEffectiveness = {
          ...template.effectiveness,
          totalShares: template.effectiveness.totalShares + 1,
          successfulShares: success
            ? template.effectiveness.successfulShares + 1
            : template.effectiveness.successfulShares,
          failedShares: !success ? template.effectiveness.failedShares + 1 : template.effectiveness.failedShares,
          socialPlatforms: {
            ...template.effectiveness.socialPlatforms,
            [platform]:
              template.effectiveness.socialPlatforms[platform as keyof typeof template.effectiveness.socialPlatforms] +
              1,
          },
        }

        return {
          ...template,
          effectiveness: updatedEffectiveness,
        }
      }
      return template
    })

    const updatedShareEvents = [shareEvent, ...analytics.shareEvents].slice(0, 100) // Keep last 100 events

    const updatedAnalytics = {
      ...analytics,
      templates: updatedTemplates,
      shareEvents: updatedShareEvents,
      totalShares: analytics.totalShares + 1,
      lastUpdated: new Date().toISOString(),
    }

    // Calculate derived metrics
    updatedAnalytics.successRate = calculateSuccessRate(updatedAnalytics)
    updatedAnalytics.mostPopularTemplate = getMostPopularTemplate(updatedAnalytics)
    updatedAnalytics.mostEffectiveTemplate = getMostEffectiveTemplate(updatedAnalytics)
    updatedAnalytics.preferredPlatform = getPreferredPlatform(updatedAnalytics)

    saveAnalytics(updatedAnalytics)

    // Show success/failure toast
    if (success) {
      toast({
        title: "Shared successfully! 🎉",
        description: `Your achievement was shared via ${platform}`,
      })
    }
  }

  const calculateSuccessRate = (data: AnalyticsData): number => {
    const totalShares = data.shareEvents.length
    if (totalShares === 0) return 0
    const successfulShares = data.shareEvents.filter((event) => event.success).length
    return Math.round((successfulShares / totalShares) * 100)
  }

  const getMostPopularTemplate = (data: AnalyticsData): string => {
    if (data.templates.length === 0) return ""
    return data.templates.reduce((prev, current) => (prev.usageCount > current.usageCount ? prev : current))
      .templateName
  }

  const getMostEffectiveTemplate = (data: AnalyticsData): string => {
    if (data.templates.length === 0) return ""
    const templatesWithShares = data.templates.filter((t) => t.effectiveness.totalShares > 0)
    if (templatesWithShares.length === 0) return ""

    return templatesWithShares.reduce((prev, current) => {
      const prevRate =
        prev.effectiveness.totalShares > 0 ? prev.effectiveness.successfulShares / prev.effectiveness.totalShares : 0
      const currentRate =
        current.effectiveness.totalShares > 0
          ? current.effectiveness.successfulShares / current.effectiveness.totalShares
          : 0
      return prevRate > currentRate ? prev : current
    }).templateName
  }

  const getPreferredPlatform = (data: AnalyticsData): string => {
    const platformCounts = data.shareEvents.reduce(
      (acc, event) => {
        acc[event.platform] = (acc[event.platform] || 0) + 1
        return acc
      },
      {} as Record<string, number>,
    )

    const entries = Object.entries(platformCounts)
    if (entries.length === 0) return ""

    return entries.reduce((prev, current) => (prev[1] > current[1] ? prev : current))[0]
  }

  const getTemplateRecommendations = () => {
    const recommendations = []

    // Most popular template
    if (analytics.mostPopularTemplate) {
      recommendations.push({
        type: "popular",
        title: "Most Used Template",
        description: `"${analytics.mostPopularTemplate}" is your go-to choice`,
        icon: "🔥",
      })
    }

    // Most effective template
    if (analytics.mostEffectiveTemplate && analytics.mostEffectiveTemplate !== analytics.mostPopularTemplate) {
      recommendations.push({
        type: "effective",
        title: "Most Effective Template",
        description: `"${analytics.mostEffectiveTemplate}" has the highest success rate`,
        icon: "🎯",
      })
    }

    // Platform recommendation
    if (analytics.preferredPlatform) {
      recommendations.push({
        type: "platform",
        title: "Preferred Platform",
        description: `You share most often on ${analytics.preferredPlatform}`,
        icon: "📱",
      })
    }

    // Success rate insight
    if (analytics.successRate > 0) {
      const rateIcon = analytics.successRate >= 80 ? "🌟" : analytics.successRate >= 60 ? "👍" : "📈"
      recommendations.push({
        type: "success",
        title: "Success Rate",
        description: `${analytics.successRate}% of your shares are successful`,
        icon: rateIcon,
      })
    }

    return recommendations
  }

  const getStyleAnalytics = () => {
    const styleStats = analytics.templates.reduce(
      (acc, template) => {
        if (!acc[template.style]) {
          acc[template.style] = {
            usage: 0,
            effectiveness: 0,
            templates: 0,
          }
        }
        acc[template.style].usage += template.usageCount
        acc[template.style].templates += 1
        if (template.effectiveness.totalShares > 0) {
          acc[template.style].effectiveness +=
            template.effectiveness.successfulShares / template.effectiveness.totalShares
        }
        return acc
      },
      {} as Record<string, { usage: number; effectiveness: number; templates: number }>,
    )

    // Calculate average effectiveness per style
    Object.keys(styleStats).forEach((style) => {
      const templatesWithShares = analytics.templates.filter(
        (t) => t.style === style && t.effectiveness.totalShares > 0,
      ).length
      if (templatesWithShares > 0) {
        styleStats[style].effectiveness = styleStats[style].effectiveness / templatesWithShares
      }
    })

    return styleStats
  }

  const clearAnalytics = () => {
    const clearedData: AnalyticsData = {
      templates: [],
      shareEvents: [],
      totalShares: 0,
      successRate: 0,
      mostPopularTemplate: "",
      mostEffectiveTemplate: "",
      preferredPlatform: "",
      lastUpdated: new Date().toISOString(),
    }
    saveAnalytics(clearedData)
    toast({
      title: "Analytics cleared",
      description: "All template analytics data has been reset",
    })
  }

  return {
    analytics,
    loading,
    trackTemplateUsage,
    trackShareEvent,
    getTemplateRecommendations,
    getStyleAnalytics,
    clearAnalytics,
    refetch: loadAnalytics,
  }
}
