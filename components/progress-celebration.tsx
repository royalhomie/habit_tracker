"use client"

import { useEffect, useState } from "react"

interface ProgressCelebrationProps {
  show: boolean
}

export function ProgressCelebration({ show }: ProgressCelebrationProps) {
  const [particles, setParticles] = useState<Array<{ id: number; x: number; y: number; emoji: string }>>([])

  useEffect(() => {
    if (show) {
      const newParticles = Array.from({ length: 20 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        emoji: ["🎉", "🎊", "⭐", "🏆", "🔥", "💪"][Math.floor(Math.random() * 6)],
      }))
      setParticles(newParticles)
    }
  }, [show])

  if (!show) return null

  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {/* Celebration overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-yellow-400/20 via-pink-400/20 to-purple-400/20 animate-pulse" />

      {/* Floating particles */}
      {particles.map((particle) => (
        <div
          key={particle.id}
          className="absolute text-2xl animate-bounce"
          style={{
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            animationDelay: `${particle.id * 100}ms`,
            animationDuration: "2s",
          }}
        >
          {particle.emoji}
        </div>
      ))}

      {/* Main celebration message */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-2xl animate-in zoom-in duration-500">
          <div className="text-center">
            <div className="text-4xl mb-2 animate-bounce">🎉</div>
            <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-pink-600">
              Perfect Day!
            </h2>
            <p className="text-muted-foreground mt-2">You completed all your habits today!</p>
          </div>
        </div>
      </div>
    </div>
  )
}
