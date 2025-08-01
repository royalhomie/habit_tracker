"use client"

import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Zap } from "lucide-react"

interface XPSystemProps {
  xp: number
  level: number
}

export function XPSystem({ xp, level }: XPSystemProps) {
  const xpForCurrentLevel = (level - 1) * 100
  const xpForNextLevel = level * 100
  const progressToNextLevel = ((xp - xpForCurrentLevel) / 100) * 100

  return (
    <div className="flex items-center gap-2">
      <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
        <Zap className="h-3 w-3 mr-1" />
        Lv.{level}
      </Badge>
      <div className="hidden sm:block">
        <div className="w-16">
          <Progress value={progressToNextLevel} className="h-1 bg-white/20" />
        </div>
        <div className="text-xs text-white/80 text-center">{xp} XP</div>
      </div>
    </div>
  )
}
