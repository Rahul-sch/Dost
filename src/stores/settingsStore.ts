import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface Settings {
  // AI Settings
  preferredProvider: "anthropic" | "groq" | "auto";
  responseLength: "concise" | "balanced" | "detailed";

  // Study Settings
  defaultStudyDuration: number; // minutes
  pomodoroLength: number; // minutes
  shortBreakLength: number; // minutes
  longBreakLength: number; // minutes
  pomodorosBeforeLongBreak: number;

  // Notification Settings
  enableNotifications: boolean;
  dailyReminderTime: string | null; // HH:MM format
  enableCheckIns: boolean;

  // Display Settings
  theme: "light" | "dark" | "system";
  compactMode: boolean;
}

const defaultSettings: Settings = {
  preferredProvider: "auto",
  responseLength: "balanced",
  defaultStudyDuration: 30,
  pomodoroLength: 25,
  shortBreakLength: 5,
  longBreakLength: 15,
  pomodorosBeforeLongBreak: 4,
  enableNotifications: true,
  dailyReminderTime: null,
  enableCheckIns: true,
  theme: "system",
  compactMode: false,
};

interface SettingsStore {
  settings: Settings;
  updateSettings: (updates: Partial<Settings>) => void;
  resetSettings: () => void;
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      settings: defaultSettings,

      updateSettings: (updates) => {
        set((state) => ({
          settings: { ...state.settings, ...updates },
        }));
      },

      resetSettings: () => {
        set({ settings: defaultSettings });
      },
    }),
    {
      name: "dost-settings",
    }
  )
);
