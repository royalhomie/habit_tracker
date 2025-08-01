"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import type { Habit } from "@/types/habit"

interface EditHabitDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  habit: Habit | null
  onSave: (habitData: Partial<Habit>) => Promise<void>
}

const HABIT_ICONS = ["🏃", "📚", "💧", "🧘", "💪", "🥗", "😴", "📝", "🎯", "🌱", "🎨", "🎵"]
const CATEGORIES = ["health", "productivity", "mindfulness", "fitness", "learning", "social", "other"]
const FREQUENCIES = ["daily", "weekly", "monthly"]

export function EditHabitDialog({ open, onOpenChange, habit, onSave }: EditHabitDialogProps) {
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [icon, setIcon] = useState("🎯")
  const [category, setCategory] = useState("other")
  const [frequency, setFrequency] = useState("daily")
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  // Reset form when habit changes
  useEffect(() => {
    if (habit) {
      setName(habit.name)
      setDescription(habit.description || "")
      setIcon(habit.icon)
      setCategory(habit.category)
      setFrequency(habit.frequency)
    } else {
      // Reset to defaults when no habit
      setName("")
      setDescription("")
      setIcon("🎯")
      setCategory("other")
      setFrequency("daily")
    }
  }, [habit])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !habit) return

    setLoading(true)
    try {
      await onSave({
        id: habit.id,
        name: name.trim(),
        description: description.trim(),
        icon,
        category,
        frequency,
      })

      toast({
        title: "Habit updated! ✨",
        description: `${name} has been updated successfully.`,
      })

      onOpenChange(false)
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update habit. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = () => {
    if (habit) {
      // Reset to original values
      setName(habit.name)
      setDescription(habit.description || "")
      setIcon(habit.icon)
      setCategory(habit.category)
      setFrequency(habit.frequency)
    }
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Habit</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="edit-name">Habit Name</Label>
            <Input
              id="edit-name"
              placeholder="e.g., Drink 8 glasses of water"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-description">Description (optional)</Label>
            <Textarea
              id="edit-description"
              placeholder="Add more details about your habit..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Icon</Label>
              <div className="grid grid-cols-6 gap-2">
                {HABIT_ICONS.map((emoji) => (
                  <Button
                    key={emoji}
                    type="button"
                    variant={icon === emoji ? "default" : "outline"}
                    size="sm"
                    className="h-10 w-10 p-0 text-lg"
                    onClick={() => setIcon(emoji)}
                  >
                    {emoji}
                  </Button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat.charAt(0).toUpperCase() + cat.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Frequency</Label>
            <Select value={frequency} onValueChange={setFrequency}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {FREQUENCIES.map((freq) => (
                  <SelectItem key={freq} value={freq}>
                    {freq.charAt(0).toUpperCase() + freq.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex gap-2 pt-4">
            <Button type="button" variant="outline" className="flex-1 bg-transparent" onClick={handleCancel}>
              Cancel
            </Button>
            <Button type="submit" className="flex-1" disabled={loading || !name.trim()}>
              {loading ? "Updating..." : "Update Habit"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
