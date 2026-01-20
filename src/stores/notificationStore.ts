import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface StudyReminder {
  id: string;
  type: "daily_study" | "session_due" | "streak_warning" | "flashcard_due";
  title: string;
  message: string;
  scheduledTime: Date;
  isRead: boolean;
  createdAt: Date;
  planId?: string;
  deckId?: string;
}

interface NotificationSettings {
  enableReminders: boolean;
  studyReminderTime: string; // HH:mm format
  enableStreakReminders: boolean;
  enableFlashcardReminders: boolean;
  reminderDays: string[]; // ['monday', 'tuesday', ...]
}

interface NotificationStore {
  reminders: StudyReminder[];
  settings: NotificationSettings;
  hasPermission: boolean;

  // Actions
  addReminder: (reminder: Omit<StudyReminder, "id" | "createdAt" | "isRead">) => StudyReminder;
  markAsRead: (reminderId: string) => void;
  clearReminder: (reminderId: string) => void;
  clearAllReminders: () => void;
  updateSettings: (settings: Partial<NotificationSettings>) => void;
  requestPermission: () => Promise<boolean>;
  sendBrowserNotification: (title: string, body: string) => void;
  getUnreadCount: () => number;
  checkAndCreateReminders: () => void;
}

const defaultSettings: NotificationSettings = {
  enableReminders: true,
  studyReminderTime: "09:00",
  enableStreakReminders: true,
  enableFlashcardReminders: true,
  reminderDays: ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"],
};

export const useNotificationStore = create<NotificationStore>()(
  persist(
    (set, get) => ({
      reminders: [],
      settings: defaultSettings,
      hasPermission: false,

      addReminder: (reminderData) => {
        const reminder: StudyReminder = {
          ...reminderData,
          id: `reminder-${Date.now()}`,
          createdAt: new Date(),
          isRead: false,
        };

        set((state) => ({
          reminders: [reminder, ...state.reminders].slice(0, 50), // Keep last 50
        }));

        return reminder;
      },

      markAsRead: (reminderId) => {
        set((state) => ({
          reminders: state.reminders.map((r) =>
            r.id === reminderId ? { ...r, isRead: true } : r
          ),
        }));
      },

      clearReminder: (reminderId) => {
        set((state) => ({
          reminders: state.reminders.filter((r) => r.id !== reminderId),
        }));
      },

      clearAllReminders: () => {
        set({ reminders: [] });
      },

      updateSettings: (newSettings) => {
        set((state) => ({
          settings: { ...state.settings, ...newSettings },
        }));
      },

      requestPermission: async () => {
        if (typeof window === "undefined" || !("Notification" in window)) {
          return false;
        }

        if (Notification.permission === "granted") {
          set({ hasPermission: true });
          return true;
        }

        if (Notification.permission === "denied") {
          set({ hasPermission: false });
          return false;
        }

        const permission = await Notification.requestPermission();
        const granted = permission === "granted";
        set({ hasPermission: granted });
        return granted;
      },

      sendBrowserNotification: (title, body) => {
        if (typeof window === "undefined" || !("Notification" in window)) {
          return;
        }

        if (Notification.permission === "granted") {
          new Notification(title, {
            body,
            icon: "/favicon.ico",
            badge: "/favicon.ico",
          });
        }
      },

      getUnreadCount: () => {
        return get().reminders.filter((r) => !r.isRead).length;
      },

      checkAndCreateReminders: () => {
        const { settings, addReminder, sendBrowserNotification } = get();
        if (!settings.enableReminders) return;

        const now = new Date();
        const dayNames = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
        const currentDay = dayNames[now.getDay()];
        const currentTime = `${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}`;

        // Check if it's the right day and time for daily reminder
        if (
          settings.reminderDays.includes(currentDay) &&
          currentTime === settings.studyReminderTime
        ) {
          const existingToday = get().reminders.find(
            (r) =>
              r.type === "daily_study" &&
              new Date(r.createdAt).toDateString() === now.toDateString()
          );

          if (!existingToday) {
            addReminder({
              type: "daily_study",
              title: "Time to study! 📚",
              message: "Your daily study session is waiting. Let's keep that streak going!",
              scheduledTime: now,
            });

            sendBrowserNotification(
              "Time to study! 📚",
              "Your daily study session is waiting. Let's keep that streak going!"
            );
          }
        }
      },
    }),
    {
      name: "dost-notifications",
    }
  )
);
