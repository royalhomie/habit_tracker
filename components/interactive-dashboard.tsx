"use client";

import { useState, useEffect, useCallback } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Target, Plus, CheckCircle2, Flame, Trophy, Star } from "lucide-react";
import { MobileNav } from "./mobile-nav";
import { NotificationBar } from "./notification-bar";
import { HabitCheckIn } from "./habit-check-in";
import { CreateHabitDialog } from "./create-habit-dialog";
import { useHabits } from "@/hooks/use-habits";
import { useNotifications } from "@/hooks/use-notifications";
import { useUserAccount } from "@/hooks/use-user-account";
import { format, isToday } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { ProgressCelebration } from "./progress-celebration";
import { XPSystem } from "./xp-system";
import { ShareModal } from "./share-modal";
import type { Habit } from "@/types/habit";

export function InteractiveDashboard() {
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [userXP, setUserXP] = useState(0);
  const [userLevel, setUserLevel] = useState(1);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [shareData, setShareData] = useState({
    text: "",
    url: "",
    habitData: null,
  });
  const {
    habits,
    loading,
    checkInHabit,
    updateHabit,
    deleteHabit,
    getHabitStreak,
    getTodayProgress,
  } = useHabits();
  const { updateStats, profile } = useUserAccount();
  const {
    scheduleDailyReminders,
    notifyStreakMilestone,
    notifyCompletion,
    notifyPerfectDay,
    settings: notificationSettings,
  } = useNotifications();
  const { toast } = useToast();

  const todayProgress = getTodayProgress();
  const totalHabits = habits.length;
  const completedToday = habits.filter((habit) =>
    habit.completions?.some((c) => isToday(new Date(c.completed_at)))
  ).length;

  const longestStreak = Math.max(...habits.map((h) => getHabitStreak(h.id)), 0);

  // Load XP from localStorage
  useEffect(() => {
    const savedXP = localStorage.getItem("user-xp");
    const savedLevel = localStorage.getItem("user-level");
    if (savedXP) setUserXP(Number.parseInt(savedXP));
    if (savedLevel) setUserLevel(Number.parseInt(savedLevel));
  }, []);

  // Save XP to localStorage and update user stats
  useEffect(() => {
    localStorage.setItem("user-xp", userXP.toString());
    localStorage.setItem("user-level", userLevel.toString());

    // Only update stats if they have changed
    const newStats = {
      level: userLevel,
      xp: userXP,
      totalHabits,
      totalCompletions: habits.reduce(
        (acc, habit) => acc + (habit.completions?.length || 0),
        0
      ),
      longestStreak,
    };

    if (
      !profile ||
      Object.entries(newStats).some(
        ([key, value]) => profile.stats[key] !== value
      )
    ) {
      updateStats(newStats);
    }
  }, [
    userXP,
    userLevel,
    totalHabits,
    habits,
    longestStreak,
    updateStats,
    profile,
  ]);

  // Schedule daily reminders when habits change
  useEffect(() => {
    if (habits.length > 0 && notificationSettings.enabled) {
      scheduleDailyReminders(habits);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [habits, notificationSettings.enabled]);

  const handleCheckIn = useCallback(
    async (habitId: string, mood?: string) => {
      const habit = habits.find((h) => h.id === habitId);
      if (!habit) return;

      const previousStreak = getHabitStreak(habitId);
      await checkInHabit(habitId);

      // Send completion notification
      notifyCompletion(habit.name, habit.icon);

      // Check for streak milestone
      const newStreak = previousStreak + 1;
      notifyStreakMilestone(habit.name, newStreak, habit.icon);

      // Add XP for completing habit
      const xpGain = 10 + (mood === "great" ? 5 : mood === "good" ? 3 : 0);
      const newXP = userXP + xpGain;
      const newLevel = Math.floor(newXP / 100) + 1;

      setUserXP(newXP);
      if (newLevel > userLevel) {
        setUserLevel(newLevel);
        toast({
          title: "🎉 Level Up!",
          description: `You've reached level ${newLevel}!`,
        });
      }

      // Check for celebration triggers
      const newProgress = getTodayProgress();
      if (newProgress === 100 && todayProgress < 100) {
        setShowCelebration(true);
        notifyPerfectDay();
        setTimeout(() => setShowCelebration(false), 3000);
      }
    },
    [
      habits,
      getHabitStreak,
      checkInHabit,
      notifyCompletion,
      notifyStreakMilestone,
      userXP,
      userLevel,
      setUserXP,
      setUserLevel,
      toast,
      getTodayProgress,
      todayProgress,
      notifyPerfectDay,
    ]
  );

  const handleEdit = useCallback((habit: any) => {
    // This will be handled by the HabitCheckIn component
  }, []);

  const handleUpdate = useCallback(
    async (habitData: Partial<Habit>) => {
      await updateHabit(habitData.id!, habitData);
    },
    [updateHabit]
  );

  const handleShare = useCallback(
    async (habit: any) => {
      const streak = getHabitStreak(habit.id);
      const shareText = `🔥 I'm on a ${streak}-day streak with "${habit.name}" on HabitFlow! ${habit.icon}`;

      const habitData = {
        name: habit.name,
        icon: habit.icon,
        streak: streak,
        category: habit.category,
      };

      // Check if Web Share API is supported and available
      if (navigator.share) {
        try {
          const shareData = {
            title: "HabitFlow Achievement",
            text: shareText,
            url: window.location.href,
          };

          // Check if the data can be shared
          if (navigator.canShare && !navigator.canShare(shareData)) {
            throw new Error("Cannot share this data");
          }

          await navigator.share(shareData);
          toast({
            title: "Shared successfully! 🎉",
            description: "Your achievement has been shared!",
          });
        } catch (error) {
          // If sharing is cancelled or fails, show our custom modal
          if (error.name !== "AbortError") {
            setShareData({
              text: shareText,
              url: window.location.href,
              habitData: habitData,
            });
            setShareModalOpen(true);
          }
        }
      } else {
        // No Web Share API support, show our custom modal
        setShareData({
          text: shareText,
          url: window.location.href,
          habitData: habitData,
        });
        setShareModalOpen(true);
      }
    },
    [getHabitStreak, toast]
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="max-w-md mx-auto bg-white dark:bg-gray-800 min-h-screen relative overflow-hidden">
        {/* Notification Bar */}
        <NotificationBar />

        {/* Animated Background Elements */}
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
          <div className="absolute top-20 left-10 w-20 h-20 bg-indigo-200 dark:bg-indigo-800 rounded-full opacity-20 animate-pulse"></div>
          <div className="absolute top-40 right-10 w-16 h-16 bg-purple-200 dark:bg-purple-800 rounded-full opacity-20 animate-bounce"></div>
          <div className="absolute bottom-40 left-5 w-12 h-12 bg-pink-200 dark:bg-pink-800 rounded-full opacity-20 animate-ping"></div>
        </div>

        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white p-6 pb-8 relative">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold animate-in slide-in-from-left duration-500">
                Good {getGreeting()}!
                <span className="animate-wave inline-block ml-2">👋</span>
              </h1>
              <p className="text-indigo-100 animate-in slide-in-from-left duration-700">
                {format(new Date(), "EEEE, MMMM d")}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <XPSystem xp={userXP} level={userLevel} />
              <Button
                onClick={() => setShowCreateDialog(true)}
                size="sm"
                className="bg-white/20 hover:bg-white/30 text-white border-white/30 hover:scale-110 transition-transform"
              >
                <Plus className="h-4 w-4 mr-1" />
                Add
              </Button>
            </div>
          </div>

          {/* Interactive Progress Overview */}
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 hover:bg-white/20 transition-colors cursor-pointer">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-indigo-100">Today's Progress</span>
              <div className="flex items-center gap-1">
                <span className="text-sm font-medium">
                  {completedToday}/{totalHabits}
                </span>
                {todayProgress === 100 && (
                  <Trophy className="h-4 w-4 text-yellow-300 animate-bounce" />
                )}
              </div>
            </div>
            <Progress value={todayProgress} className="h-3 bg-white/20" />
            {todayProgress > 0 && (
              <div className="mt-2 text-xs text-indigo-200">
                {todayProgress === 100
                  ? "🎉 Perfect day!"
                  : `${Math.round(todayProgress)}% complete - Keep going!`}
              </div>
            )}
          </div>
        </div>

        {/* Enhanced Stats Cards */}
        <div className="px-4 -mt-4 mb-6">
          <div className="grid grid-cols-3 gap-3">
            <Card className="text-center hover:shadow-lg transition-all duration-200 hover:scale-105 cursor-pointer">
              <CardContent className="p-3">
                <div className="flex items-center justify-center mb-1">
                  <Flame className="h-5 w-5 text-orange-500 animate-pulse" />
                </div>
                <div className="text-lg font-bold">{longestStreak}</div>
                <div className="text-xs text-muted-foreground">Best Streak</div>
                {longestStreak >= 7 && (
                  <Star className="h-3 w-3 text-yellow-500 mx-auto mt-1" />
                )}
              </CardContent>
            </Card>
            <Card className="text-center hover:shadow-lg transition-all duration-200 hover:scale-105 cursor-pointer">
              <CardContent className="p-3">
                <div className="flex items-center justify-center mb-1">
                  <Target className="h-5 w-5 text-blue-500" />
                </div>
                <div className="text-lg font-bold">{totalHabits}</div>
                <div className="text-xs text-muted-foreground">
                  Active Habits
                </div>
              </CardContent>
            </Card>
            <Card className="text-center hover:shadow-lg transition-all duration-200 hover:scale-105 cursor-pointer">
              <CardContent className="p-3">
                <div className="flex items-center justify-center mb-1">
                  <CheckCircle2 className="h-5 w-5 text-green-500" />
                </div>
                <div className="text-lg font-bold">{completedToday}</div>
                <div className="text-xs text-muted-foreground">Completed</div>
                {completedToday === totalHabits && totalHabits > 0 && (
                  <div className="text-xs text-green-600 font-medium mt-1">
                    Perfect! 🎯
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Today's Habits */}
        <div className="px-4 pb-20">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Today's Habits</h2>
            <Badge variant="secondary" className="text-xs animate-pulse">
              {completedToday}/{totalHabits}
            </Badge>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-4">
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : habits.length === 0 ? (
            <Card className="text-center py-8 hover:shadow-lg transition-shadow">
              <CardContent>
                <div className="animate-bounce mb-4">
                  <Target className="h-12 w-12 text-muted-foreground mx-auto" />
                </div>
                <h3 className="font-medium mb-2">No habits yet</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Create your first habit to start building positive routines
                </p>
                <Button
                  onClick={() => setShowCreateDialog(true)}
                  className="hover:scale-105 transition-transform"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Create Habit
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {habits.map((habit, index) => (
                <div
                  key={habit.id}
                  className="animate-in slide-in-from-bottom duration-300"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <HabitCheckIn
                    habit={habit}
                    onCheckIn={(mood) => handleCheckIn(habit.id, mood)}
                    onEdit={() => handleEdit(habit)}
                    onUpdate={handleUpdate}
                    onDelete={() => deleteHabit(habit.id)}
                    onShare={() => handleShare(habit)}
                    streak={getHabitStreak(habit.id)}
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        <MobileNav />
        <ShareModal
          open={shareModalOpen}
          onOpenChange={setShareModalOpen}
          shareText={shareData.text}
          shareUrl={shareData.url}
          habitData={shareData.habitData}
        />
        <CreateHabitDialog
          open={showCreateDialog}
          onOpenChange={setShowCreateDialog}
        />
        <ProgressCelebration show={showCelebration} />
      </div>
    </div>
  );
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "morning";
  if (hour < 17) return "afternoon";
  return "evening";
}
