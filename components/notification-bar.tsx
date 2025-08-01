"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Bell, BellOff, CheckCheck, Trash2, X } from "lucide-react";
import { useNotifications } from "@/hooks/use-notifications";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";

export function NotificationBar() {
  const [isOpen, setIsOpen] = useState(false);
  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    clearAllNotifications,
  } = useNotifications();

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "streak":
        return "🔥";
      case "achievement":
        return "🏆";
      case "completion":
        return "✅";
      case "perfect-day":
        return "🌟";
      case "daily":
        return "⏰";
      default:
        return "🔔";
    }
  };

  const getNotificationColor = (type: string) => {
    switch (type) {
      case "streak":
        return "border-l-orange-500 bg-orange-50 dark:bg-orange-950";
      case "achievement":
        return "border-l-yellow-500 bg-yellow-50 dark:bg-yellow-950";
      case "completion":
        return "border-l-green-500 bg-green-50 dark:bg-green-950";
      case "perfect-day":
        return "border-l-purple-500 bg-purple-50 dark:bg-purple-950";
      case "daily":
        return "border-l-blue-500 bg-blue-50 dark:bg-blue-950";
      default:
        return "border-l-gray-500 bg-gray-50 dark:bg-gray-950";
    }
  };

  // Helper to format timestamp only on client
  function useClientDateString(timestamp: string | undefined) {
    const [dateString, setDateString] = useState("");
    useEffect(() => {
      if (timestamp) {
        setDateString(new Date(timestamp).toLocaleString());
      }
    }, [timestamp]);
    return dateString;
  }

  if (!isOpen) {
    return (
      <div className="fixed z-40 left-4 top-4">
        <Button
          onClick={() => setIsOpen(true)}
          size="sm"
          variant="outline"
          className="relative border border-indigo-200 bg-indigo-50 text-indigo-600 shadow-lg hover:bg-indigo-100 hover:text-indigo-700 transition-all"
        >
          <Bell className="h-5 w-5 text-indigo-600" />
          {unreadCount > 0 && (
            <Badge
              variant="destructive"
              className="absolute -top-2 -right-2 h-5 w-5 p-0 flex items-center justify-center text-xs"
            >
              {unreadCount > 99 ? "99+" : unreadCount}
            </Badge>
          )}
        </Button>
      </div>
    );
  }

  return (
    <div className="fixed z-40 left-4 top-4 w-80 max-w-[calc(100vw-2rem)]">
      <Card className="shadow-2xl border-2">
        <div className="p-4 border-b bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-t-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              <h3 className="font-semibold">Notifications</h3>
              {unreadCount > 0 && (
                <Badge variant="secondary" className="bg-white/20 text-white">
                  {unreadCount}
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-1">
              {notifications.length > 0 && (
                <>
                  <Button
                    onClick={markAllAsRead}
                    size="sm"
                    variant="ghost"
                    className="text-white hover:bg-white/20 h-8 w-8 p-0"
                    title="Mark all as read"
                  >
                    <CheckCheck className="h-4 w-4" />
                  </Button>
                  <Button
                    onClick={clearAllNotifications}
                    size="sm"
                    variant="ghost"
                    className="text-white hover:bg-white/20 h-8 w-8 p-0"
                    title="Clear all"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </>
              )}
              <Button
                onClick={() => setIsOpen(false)}
                size="sm"
                variant="ghost"
                className="text-white hover:bg-white/20 h-8 w-8 p-0"
                title="Close"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
        <CardContent className="p-0">
          {notifications.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              <BellOff className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="font-medium mb-1">No notifications yet</p>
              <p className="text-sm">
                You'll see habit reminders and achievements here
              </p>
            </div>
          ) : (
            <ScrollArea className="h-96 max-h-[60vh]">
              <div className="p-2 space-y-2">
                {notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={cn(
                      "p-3 rounded-lg border-l-4 cursor-pointer transition-all hover:shadow-md bg-white dark:bg-gray-900 flex items-start gap-3 relative",
                      notification.type === "daily" && "border-l-blue-500",
                      notification.type === "streak" && "border-l-orange-500",
                      notification.type === "achievement" &&
                        "border-l-yellow-500",
                      notification.type === "completion" &&
                        "border-l-green-500",
                      notification.type === "perfect-day" &&
                        "border-l-purple-500",
                      !notification.read &&
                        "ring-2 ring-blue-200 dark:ring-blue-800"
                    )}
                    onClick={() => markAsRead(notification.id)}
                  >
                    <div className="flex flex-col items-center justify-center mr-2">
                      <span className="text-2xl">
                        {notification.type === "streak"
                          ? "🔥"
                          : notification.type === "achievement"
                          ? "🏆"
                          : notification.type === "completion"
                          ? "✅"
                          : notification.type === "perfect-day"
                          ? "🌟"
                          : notification.type === "daily"
                          ? "⏰"
                          : "🔔"}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm truncate">
                          {notification.title ||
                            (notification.type === "daily"
                              ? "Habit Reminder"
                              : notification.type === "streak"
                              ? "Streak Milestone"
                              : notification.type === "achievement"
                              ? "Achievement"
                              : notification.type === "completion"
                              ? "Habit Completed"
                              : notification.type === "perfect-day"
                              ? "Perfect Day"
                              : "Notification")}
                        </span>
                        {!notification.read && (
                          <span className="ml-2 text-xs text-blue-500">
                            ● Unread
                          </span>
                        )}
                      </div>
                      <div className="text-sm text-muted-foreground truncate">
                        {notification.message}
                      </div>
                      <div className="text-xs text-gray-400 mt-1">
                        {useClientDateString(notification.timestamp)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
