"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Gift, Sparkles, CheckCircle2 } from "lucide-react"

interface RewardModalProps {
  reward: any
  onClose: () => void
}

export function RewardModal({ reward, onClose }: RewardModalProps) {
  if (!reward) return null

  return (
    <Dialog open={!!reward} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center">🎉 Reward Claimed!</DialogTitle>
        </DialogHeader>

        <div className="text-center py-6">
          {/* Animated reward icon */}
          <div className="relative mb-4">
            <div className="w-20 h-20 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full mx-auto flex items-center justify-center animate-bounce">
              <Gift className="h-10 w-10 text-white" />
            </div>
            {/* Sparkle effects */}
            <div className="absolute -top-2 -right-2 animate-ping">
              <Sparkles className="h-6 w-6 text-yellow-400" />
            </div>
            <div className="absolute -bottom-2 -left-2 animate-ping" style={{ animationDelay: "0.5s" }}>
              <Sparkles className="h-4 w-4 text-orange-400" />
            </div>
          </div>

          <h3 className="text-xl font-bold mb-2">{reward.name}</h3>
          <p className="text-muted-foreground mb-4">{reward.description}</p>

          <div className="bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-950 dark:to-orange-950 rounded-lg p-4 mb-6">
            <div className="flex items-center justify-center gap-2 text-yellow-700 dark:text-yellow-300">
              <CheckCircle2 className="h-5 w-5" />
              <span className="font-medium">+{reward.points} Challenge Points</span>
            </div>
          </div>

          <Button onClick={onClose} className="w-full">
            Awesome!
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
