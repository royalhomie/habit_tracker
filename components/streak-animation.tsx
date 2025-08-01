"use client"

import { Flame } from "lucide-react"

interface StreakAnimationProps {
  streak: number
  show: boolean
}

export function StreakAnimation({ streak, show }: StreakAnimationProps) {
  if (!show) {
    return (
      <div className="flex items-center gap-1">
        <Flame className="h-3 w-3 text-orange-500" />
        <span className="text-orange-600 font-medium">{streak}</span>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-1 relative">
      <div className="animate-bounce">
        <Flame className="h-4 w-4 text-orange-500" />
      </div>
      <span className="text-orange-600 font-bold animate-pulse">{streak}</span>

      {/* Fire particles */}
      <div className="absolute -top-2 -right-2">
        <div className="animate-ping absolute inline-flex h-2 w-2 rounded-full bg-orange-400 opacity-75"></div>
        <div className="relative inline-flex rounded-full h-2 w-2 bg-orange-500"></div>
      </div>

      {/* Celebration text */}
      <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 animate-bounce">
        <span className="text-xs font-bold text-orange-600 whitespace-nowrap">🔥 {streak} day streak!</span>
      </div>
    </div>
  )
}
