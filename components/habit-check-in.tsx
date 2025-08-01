"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  CheckCircle2,
  Circle,
  Flame,
  Clock,
  MoreVertical,
  Edit,
  Trash2,
  Share,
} from "lucide-react";
import { isToday } from "date-fns";
import type { Habit } from "@/types/habit";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoodSelector } from "./mood-selector";
import { StreakAnimation } from "./streak-animation";
import { HapticFeedback } from "./haptic-feedback";
import { EditHabitDialog } from "./edit-habit-dialog";

interface HabitCheckInProps {
  habit: Habit;
  onCheckIn: (mood?: string) => void;
  onEdit: () => void;
  onUpdate: (habitData: Partial<Habit>) => Promise<void>;
  onDelete: () => void;
  onShare: () => Promise<void>;
  streak: number;
}

export function HabitCheckIn({
  habit,
  onCheckIn,
  onEdit,
  onUpdate,
  onDelete,
  onShare,
  streak,
}: HabitCheckInProps) {
  const [showMoodSelector, setShowMoodSelector] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [showStreakAnimation, setShowStreakAnimation] = useState(false);
  const isCompletedToday =
    habit.completions?.some((c) => isToday(new Date(c.completed_at))) || false;
  const [showEditDialog, setShowEditDialog] = useState(false);

  const getCategoryColor = (category: string) => {
    const colors = {
      health:
        "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
      productivity:
        "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
      mindfulness:
        "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300",
      fitness:
        "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300",
      learning:
        "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
      social: "bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-300",
      other: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300",
    };
    return colors[category as keyof typeof colors] || colors.other;
  };

  const handleCheckIn = (mood?: string) => {
    if (!isCompletedToday) {
      onCheckIn(mood);
      if (streak >= 2) {
        setShowStreakAnimation(true);
        setTimeout(() => setShowStreakAnimation(false), 2000);
      }
    }
    setShowMoodSelector(false);
  };

  const handleLongPress = () => {
    if (!isCompletedToday) {
      setShowMoodSelector(true);
    }
  };

  // Helper to format date only on client
  function useClientDateString(date: string | undefined) {
    const [dateString, setDateString] = useState("");
    useEffect(() => {
      if (date) {
        setDateString(new Date(date).toLocaleDateString());
      }
    }, [date]);
    return dateString;
  }

  return (
    <>
      <Card
        className={`transition-all duration-300 cursor-pointer ${
          isCompletedToday
            ? "ring-2 ring-green-500 bg-green-50 dark:bg-green-950 scale-[0.98]"
            : "hover:shadow-lg hover:scale-[1.02] active:scale-[0.98]"
        } ${isExpanded ? "shadow-xl" : ""}`}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-2xl animate-pulse">{habit.icon}</span>
                <h3
                  className={`font-medium transition-colors ${
                    isCompletedToday ? "text-green-800 dark:text-green-200" : ""
                  }`}
                >
                  {habit.name}
                </h3>
                {streak > 0 && (
                  <StreakAnimation streak={streak} show={showStreakAnimation} />
                )}
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Badge
                  variant="secondary"
                  className={getCategoryColor(habit.category)}
                >
                  {habit.category}
                </Badge>
                {streak > 0 && (
                  <div className="flex items-center gap-1 animate-bounce">
                    <Flame className="h-3 w-3 text-orange-500" />
                    <span className="text-orange-600 font-bold">{streak}</span>
                  </div>
                )}
                <div className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  <span>{habit.frequency}</span>
                </div>
              </div>

              {/* Expanded Content */}
              {isExpanded && (
                <div className="mt-3 pt-3 border-t animate-in slide-in-from-top-2 duration-200">
                  {habit.description && (
                    <p className="text-sm text-muted-foreground mb-2">
                      {habit.description}
                    </p>
                  )}
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>
                      Created: {useClientDateString(habit.created_at)}
                    </span>
                    <span>•</span>
                    <span>Completions: {habit.completions?.length || 0}</span>
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 ml-4">
              <Button
                onClick={(e) => {
                  e.stopPropagation();
                  handleCheckIn();
                }}
                onMouseDown={(e) => {
                  e.stopPropagation();
                  // Simulate long press on desktop
                  const timer = setTimeout(handleLongPress, 500);
                  const cleanup = () => {
                    clearTimeout(timer);
                    document.removeEventListener("mouseup", cleanup);
                  };
                  document.addEventListener("mouseup", cleanup);
                }}
                variant={isCompletedToday ? "default" : "outline"}
                size="sm"
                className={`transition-all duration-200 ${
                  isCompletedToday
                    ? "bg-green-600 hover:bg-green-700 animate-pulse"
                    : "hover:scale-110 active:scale-95"
                }`}
                disabled={isCompletedToday}
              >
                {isCompletedToday ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 mr-1" />
                    Done
                  </>
                ) : (
                  <>
                    <Circle className="h-4 w-4 mr-1" />
                    Mark
                  </>
                )}
              </Button>

              {/* <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => e.stopPropagation()}
                    className="hover:scale-110 transition-transform"
                  >
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem
                    onClick={(e) => {
                      e.stopPropagation()
                      setShowEditDialog(true)
                    }}
                  >
                    <Edit className="h-4 w-4 mr-2" />
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={(e) => {
                      e.stopPropagation()
                      onShare()
                    }}
                  >
                    <Share className="h-4 w-4 mr-2" />
                    Share
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={(e) => {
                      e.stopPropagation()
                      onDelete()
                    }}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu> */}
            </div>
          </div>
        </CardContent>
      </Card>

      <MoodSelector
        open={showMoodSelector}
        onOpenChange={setShowMoodSelector}
        onSelect={handleCheckIn}
      />

      <HapticFeedback trigger={isCompletedToday} />
      <EditHabitDialog
        open={showEditDialog}
        onOpenChange={setShowEditDialog}
        habit={habit}
        onSave={onUpdate}
      />
    </>
  );
}
