"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"

interface MoodSelectorProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSelect: (mood: string) => void
}

const MOODS = [
  { emoji: "😊", label: "Great", value: "great" },
  { emoji: "🙂", label: "Good", value: "good" },
  { emoji: "😐", label: "Okay", value: "okay" },
  { emoji: "😔", label: "Tough", value: "tough" },
  { emoji: "😫", label: "Hard", value: "hard" },
]

export function MoodSelector({ open, onOpenChange, onSelect }: MoodSelectorProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>How did it feel? 🎯</DialogTitle>
        </DialogHeader>
        <div className="grid grid-cols-5 gap-3 py-4">
          {MOODS.map((mood) => (
            <Button
              key={mood.value}
              variant="outline"
              className="h-16 flex-col gap-1 hover:scale-110 transition-transform bg-transparent"
              onClick={() => onSelect(mood.value)}
            >
              <span className="text-2xl">{mood.emoji}</span>
              <span className="text-xs">{mood.label}</span>
            </Button>
          ))}
        </div>
        <Button variant="ghost" onClick={() => onSelect()} className="w-full">
          Skip mood tracking
        </Button>
      </DialogContent>
    </Dialog>
  )
}
