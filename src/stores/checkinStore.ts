import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface Checkin {
  id: string;
  date: Date;
  type: "morning" | "progress" | "missed" | "celebration" | "exam_reminder";
  message: string;
  dismissed: boolean;
}

interface CheckinStore {
  checkins: Checkin[];
  lastCheckinDate: string | null;

  // Actions
  addCheckin: (checkin: Omit<Checkin, "id" | "dismissed">) => void;
  dismissCheckin: (checkinId: string) => void;
  getActiveCheckin: () => Checkin | null;
  shouldShowCheckin: () => boolean;
  markTodayCheckedIn: () => void;
}

export const useCheckinStore = create<CheckinStore>()(
  persist(
    (set, get) => ({
      checkins: [],
      lastCheckinDate: null,

      addCheckin: (checkin) => {
        const newCheckin: Checkin = {
          ...checkin,
          id: `checkin-${Date.now()}`,
          dismissed: false,
        };

        set((state) => ({
          checkins: [newCheckin, ...state.checkins].slice(0, 50), // Keep last 50
        }));
      },

      dismissCheckin: (checkinId) => {
        set((state) => ({
          checkins: state.checkins.map((c) =>
            c.id === checkinId ? { ...c, dismissed: true } : c
          ),
        }));
      },

      getActiveCheckin: () => {
        const today = new Date().toDateString();
        return get().checkins.find(
          (c) => new Date(c.date).toDateString() === today && !c.dismissed
        ) || null;
      },

      shouldShowCheckin: () => {
        const { lastCheckinDate } = get();
        const today = new Date().toDateString();

        // Show check-in if we haven't shown one today
        if (lastCheckinDate !== today) {
          return true;
        }

        // Also check if there's an active undismissed check-in
        return get().getActiveCheckin() !== null;
      },

      markTodayCheckedIn: () => {
        set({ lastCheckinDate: new Date().toDateString() });
      },
    }),
    {
      name: "dost-checkins",
    }
  )
);
