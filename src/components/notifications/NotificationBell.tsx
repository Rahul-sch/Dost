"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useNotificationStore, StudyReminder } from "@/stores/notificationStore";
import { formatDistanceToNow } from "date-fns";

export function NotificationBell() {
  const [isOpen, setIsOpen] = useState(false);

  const reminders = useNotificationStore((state) => state.reminders);
  const unreadCount = useNotificationStore((state) => state.getUnreadCount());
  const markAsRead = useNotificationStore((state) => state.markAsRead);
  const clearReminder = useNotificationStore((state) => state.clearReminder);
  const clearAllReminders = useNotificationStore((state) => state.clearAllReminders);
  const requestPermission = useNotificationStore((state) => state.requestPermission);
  const hasPermission = useNotificationStore((state) => state.hasPermission);
  const checkAndCreateReminders = useNotificationStore((state) => state.checkAndCreateReminders);

  // Request permission on mount
  useEffect(() => {
    requestPermission();
  }, [requestPermission]);

  // Check for reminders periodically
  useEffect(() => {
    checkAndCreateReminders();
    const interval = setInterval(checkAndCreateReminders, 60000); // Check every minute
    return () => clearInterval(interval);
  }, [checkAndCreateReminders]);

  // Mark as read when opening
  const handleOpen = () => {
    setIsOpen(true);
    // Mark all as read after a delay
    setTimeout(() => {
      reminders.filter((r) => !r.isRead).forEach((r) => markAsRead(r.id));
    }, 2000);
  };

  const getReminderIcon = (type: StudyReminder["type"]) => {
    switch (type) {
      case "daily_study":
        return "📚";
      case "session_due":
        return "⏰";
      case "streak_warning":
        return "🔥";
      case "flashcard_due":
        return "📇";
      default:
        return "🔔";
    }
  };

  return (
    <div className="relative">
      <Button
        variant="ghost"
        size="sm"
        className="relative"
        onClick={handleOpen}
      >
        <span className="text-xl">🔔</span>
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </Button>

      {/* Dropdown */}
      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          <Card className="absolute right-0 top-full mt-2 w-80 z-50 max-h-96 overflow-auto shadow-lg">
            <CardHeader className="py-3 flex flex-row items-center justify-between">
              <CardTitle className="text-sm">Notifications</CardTitle>
              {reminders.length > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-xs"
                  onClick={clearAllReminders}
                >
                  Clear all
                </Button>
              )}
            </CardHeader>
            <CardContent className="p-0">
              {!hasPermission && (
                <div className="p-3 border-b bg-muted/50">
                  <p className="text-xs text-muted-foreground mb-2">
                    Enable notifications to get study reminders
                  </p>
                  <Button size="sm" onClick={requestPermission}>
                    Enable Notifications
                  </Button>
                </div>
              )}

              {reminders.length > 0 ? (
                <div className="divide-y">
                  {reminders.slice(0, 10).map((reminder) => (
                    <div
                      key={reminder.id}
                      className={`p-3 flex gap-3 ${
                        !reminder.isRead ? "bg-primary/5" : ""
                      }`}
                    >
                      <span className="text-xl flex-shrink-0">
                        {getReminderIcon(reminder.type)}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{reminder.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {reminder.message}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {formatDistanceToNow(new Date(reminder.createdAt), {
                            addSuffix: true,
                          })}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="flex-shrink-0 h-6 w-6 p-0"
                        onClick={() => clearReminder(reminder.id)}
                      >
                        ✕
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-6 text-center text-sm text-muted-foreground">
                  No notifications yet
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
