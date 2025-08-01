"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Copy, Share2, Twitter, Facebook, MessageCircle, Edit3, Sparkles, Zap, Trophy, BarChart3 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { TemplateManager } from "./template-manager"
import { AnalyticsDashboard } from "./analytics-dashboard"
import { useTemplateAnalytics } from "@/hooks/use-template-analytics"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface ShareModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  shareText: string
  shareUrl?: string
  habitData?: {
    name: string
    icon: string
    streak: number
    category: string
  }
}

interface ShareTemplate {
  id: string
  name: string
  icon: React.ReactNode
  template: string
  style: "casual" | "motivational" | "achievement" | "humble" | "funny"
}

const SHARE_TEMPLATES: ShareTemplate[] = [
  {
    id: "achievement",
    name: "Achievement",
    icon: <Trophy className="h-4 w-4" />,
    template:
      "🏆 Just hit a {streak}-day streak with '{habit}' on HabitFlow! {icon} Consistency pays off! #HabitFlow #PersonalGrowth",
    style: "achievement",
  },
  {
    id: "motivational",
    name: "Motivational",
    icon: <Zap className="h-4 w-4" />,
    template:
      "💪 Day {streak} of '{habit}' complete! {icon} Small steps, big changes. What habit are you building? #HabitFlow #Motivation",
    style: "motivational",
  },
  {
    id: "casual",
    name: "Casual",
    icon: <Sparkles className="h-4 w-4" />,
    template: "Been doing '{habit}' for {streak} days straight! {icon} Pretty happy about it 😊 #HabitFlow",
    style: "casual",
  },
  {
    id: "humble",
    name: "Humble Brag",
    icon: <span className="text-sm">😌</span>,
    template: "Not to brag, but I've been consistent with '{habit}' for {streak} days now {icon} #HabitFlow #SmallWins",
    style: "humble",
  },
  {
    id: "funny",
    name: "Funny",
    icon: <span className="text-sm">😄</span>,
    template:
      "Me: I'll never stick to habits\nAlso me: {streak} days of '{habit}' {icon} HabitFlow is making me look like a responsible adult! 😂",
    style: "funny",
  },
  {
    id: "simple",
    name: "Simple",
    icon: <span className="text-sm">✨</span>,
    template: "{streak} days of '{habit}' {icon} #HabitFlow",
    style: "casual",
  },
]

export function ShareModal({ open, onOpenChange, shareText, shareUrl = "", habitData }: ShareModalProps) {
  const [selectedTemplate, setSelectedTemplate] = useState(0)
  const [customMessage, setCustomMessage] = useState("")
  const [isCustomizing, setIsCustomizing] = useState(false)
  const [copied, setCopied] = useState(false)
  const { toast } = useToast()
  const [customTemplates, setCustomTemplates] = useState<any[]>([])
  const { trackTemplateUsage, trackShareEvent, analytics } = useTemplateAnalytics()

  // Load custom templates
  useEffect(() => {
    const saved = localStorage.getItem("custom-share-templates")
    if (saved) {
      try {
        setCustomTemplates(JSON.parse(saved))
      } catch (error) {
        console.error("Failed to load custom templates:", error)
      }
    }
  }, [open])

  const allTemplates = [
    ...SHARE_TEMPLATES,
    ...customTemplates.map((t) => ({
      id: t.id,
      name: t.name,
      icon: <Sparkles className="h-4 w-4" />,
      template: t.template,
      style: t.style,
    })),
  ]

  // Generate message based on template and habit data
  const generateMessage = (template: any) => {
    if (!habitData) return shareText

    return template.template
      .replace(/{habit}/g, habitData.name)
      .replace(/{icon}/g, habitData.icon)
      .replace(/{streak}/g, habitData.streak.toString())
      .replace(/{category}/g, habitData.category)
  }

  const currentMessage = isCustomizing ? customMessage : generateMessage(allTemplates[selectedTemplate])

  // Update custom message when template changes
  useEffect(() => {
    if (!isCustomizing) {
      setCustomMessage(generateMessage(SHARE_TEMPLATES[selectedTemplate]))
    }
  }, [selectedTemplate, habitData, isCustomizing])

  // Initialize custom message
  useEffect(() => {
    if (open && !customMessage) {
      setCustomMessage(generateMessage(SHARE_TEMPLATES[0]))
    }
  }, [open])

  // Track template selection
  const handleTemplateSelect = (index: number) => {
    setSelectedTemplate(index)
    setIsCustomizing(false)

    const template = allTemplates[index]
    trackTemplateUsage(template.id, template.name, template.style)
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentMessage)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)

      // Track copy event
      const template = allTemplates[selectedTemplate]
      trackShareEvent(template.id, template.name, "copy", true, habitData)
    } catch (error) {
      const template = allTemplates[selectedTemplate]
      trackShareEvent(template.id, template.name, "copy", false, habitData)

      toast({
        title: "Copy failed",
        description: "Please copy the text manually",
        variant: "destructive",
      })
    }
  }

  const handleSocialShare = async (platform: string) => {
    const template = allTemplates[selectedTemplate]

    try {
      const encodedText = encodeURIComponent(currentMessage)
      const encodedUrl = encodeURIComponent(shareUrl)

      let url = ""
      switch (platform) {
        case "twitter":
          url = `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`
          break
        case "facebook":
          url = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}&quote=${encodedText}`
          break
        case "whatsapp":
          url = `https://wa.me/?text=${encodedText}%20${encodedUrl}`
          break
      }

      if (url) {
        window.open(url, "_blank", "width=600,height=400")
        // Track successful share
        trackShareEvent(template.id, template.name, platform, true, habitData)
      }
    } catch (error) {
      // Track failed share
      trackShareEvent(template.id, template.name, platform, false, habitData)
    }
  }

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

  // Get template usage stats for display
  const getTemplateStats = (templateId: string) => {
    const templateStats = analytics.templates.find((t) => t.templateId === templateId)
    if (!templateStats) return null

    const successRate =
      templateStats.effectiveness.totalShares > 0
        ? Math.round((templateStats.effectiveness.successfulShares / templateStats.effectiveness.totalShares) * 100)
        : 0

    return {
      uses: templateStats.usageCount,
      successRate,
      isPopular: templateStats.templateName === analytics.mostPopularTemplate,
      isEffective: templateStats.templateName === analytics.mostEffectiveTemplate,
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Share2 className="h-5 w-5" />
            Share Your Achievement
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="share" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="share">Share</TabsTrigger>
            <TabsTrigger value="templates">Templates</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="share" className="space-y-6">
            {/* Template Selection */}
            {habitData && (
              <div className="space-y-3">
                <Label>Choose a Template</Label>
                <div className="grid grid-cols-2 gap-2">
                  {allTemplates.map((template, index) => {
                    const stats = getTemplateStats(template.id)
                    return (
                      <Button
                        key={template.id}
                        onClick={() => handleTemplateSelect(index)}
                        variant={selectedTemplate === index && !isCustomizing ? "default" : "outline"}
                        className="h-auto p-3 flex flex-col gap-1 relative"
                      >
                        <div className="flex items-center gap-2">
                          {template.icon}
                          <span className="text-sm font-medium">{template.name}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Badge variant="secondary" className={`text-xs ${getStyleColor(template.style)}`}>
                            {template.style}
                          </Badge>
                          {stats?.isPopular && (
                            <Badge variant="secondary" className="text-xs bg-orange-100 text-orange-800">
                              🔥 Popular
                            </Badge>
                          )}
                          {stats?.isEffective && (
                            <Badge variant="secondary" className="text-xs bg-green-100 text-green-800">
                              🎯 Effective
                            </Badge>
                          )}
                        </div>
                        {stats && (
                          <div className="text-xs text-muted-foreground">
                            {stats.uses} uses • {stats.successRate}% success
                          </div>
                        )}
                      </Button>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Message Preview/Editor */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label htmlFor="message">Your Message</Label>
                <Button
                  onClick={() => {
                    setIsCustomizing(!isCustomizing)
                    if (!isCustomizing) {
                      setCustomMessage(currentMessage)
                    }
                  }}
                  variant="ghost"
                  size="sm"
                  className="text-xs"
                >
                  <Edit3 className="h-3 w-3 mr-1" />
                  {isCustomizing ? "Use Template" : "Customize"}
                </Button>
              </div>

              {isCustomizing ? (
                <Textarea
                  id="message"
                  value={customMessage}
                  onChange={(e) => setCustomMessage(e.target.value)}
                  rows={4}
                  className="resize-none"
                  placeholder="Write your custom message..."
                />
              ) : (
                <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg border">
                  <p className="text-sm whitespace-pre-wrap">{currentMessage}</p>
                </div>
              )}

              {/* Character count */}
              <div className="flex justify-between items-center text-xs text-muted-foreground">
                <span>{currentMessage.length} characters</span>
                {currentMessage.length > 280 && <span className="text-orange-600">Twitter limit exceeded</span>}
              </div>
            </div>

            {/* Copy Button */}
            <div className="flex gap-2">
              <Button
                onClick={handleCopy}
                variant="outline"
                className={`flex-1 ${copied ? "bg-green-50 border-green-200" : ""}`}
              >
                <Copy className="h-4 w-4 mr-2" />
                {copied ? "Copied!" : "Copy Message"}
              </Button>
            </div>

            {/* Social Share Buttons */}
            <div className="space-y-3">
              <Label>Share on Social Media</Label>
              <div className="grid grid-cols-3 gap-2">
                <Button
                  onClick={() => handleSocialShare("twitter")}
                  variant="outline"
                  className="flex flex-col gap-1 h-16 bg-blue-50 hover:bg-blue-100 border-blue-200"
                >
                  <Twitter className="h-5 w-5 text-blue-500" />
                  <span className="text-xs">Twitter</span>
                </Button>
                <Button
                  onClick={() => handleSocialShare("facebook")}
                  variant="outline"
                  className="flex flex-col gap-1 h-16 bg-blue-50 hover:bg-blue-100 border-blue-200"
                >
                  <Facebook className="h-5 w-5 text-blue-600" />
                  <span className="text-xs">Facebook</span>
                </Button>
                <Button
                  onClick={() => handleSocialShare("whatsapp")}
                  variant="outline"
                  className="flex flex-col gap-1 h-16 bg-green-50 hover:bg-green-100 border-green-200"
                >
                  <MessageCircle className="h-5 w-5 text-green-600" />
                  <span className="text-xs">WhatsApp</span>
                </Button>
              </div>
            </div>

            {/* Template Tips */}
            {habitData && !isCustomizing && (
              <div className="p-3 bg-blue-50 dark:bg-blue-950 rounded-lg border border-blue-200 dark:border-blue-800">
                <div className="flex items-start gap-2">
                  <Sparkles className="h-4 w-4 text-blue-600 mt-0.5" />
                  <div className="text-xs text-blue-700 dark:text-blue-300">
                    <p className="font-medium mb-1">Template Variables:</p>
                    <p>
                      • {`{habit}`} = {habitData.name}
                    </p>
                    <p>
                      • {`{streak}`} = {habitData.streak} days
                    </p>
                    <p>
                      • {`{icon}`} = {habitData.icon}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="templates">
            <TemplateManager>
              <div className="w-full h-full" />
            </TemplateManager>
          </TabsContent>

          <TabsContent value="analytics">
            <AnalyticsDashboard />
          </TabsContent>
        </Tabs>

        <div className="flex justify-between items-center pt-4 border-t">
          <div className="text-xs text-muted-foreground">
            {analytics.totalShares > 0 && (
              <span className="flex items-center gap-1">
                <BarChart3 className="h-3 w-3" />
                {analytics.totalShares} total shares • {analytics.successRate}% success rate
              </span>
            )}
          </div>
          <Button onClick={() => onOpenChange(false)}>Done</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
