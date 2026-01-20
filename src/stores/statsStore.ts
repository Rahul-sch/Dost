import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface DailyStats {
  date: string; // YYYY-MM-DD
  sessionsCompleted: number;
  minutesStudied: number;
  quizzesTaken: number;
  averageQuizScore: number;
}

interface StatsStore {
  dailyStats: DailyStats[];
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string | null;

  // Actions
  recordStudySession: (minutes: number) => void;
  recordQuizCompletion: (score: number) => void;
  getTodayStats: () => DailyStats;
  getWeekStats: () => DailyStats[];
  getMonthStats: () => DailyStats[];
  updateStreak: () => void;
}

const getTodayKey = () => {
  const today = new Date();
  return today.toISOString().split("T")[0];
};

const getYesterdayKey = () => {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return yesterday.toISOString().split("T")[0];
};

export const useStatsStore = create<StatsStore>()(
  persist(
    (set, get) => ({
      dailyStats: [],
      currentStreak: 0,
      longestStreak: 0,
      lastActiveDate: null,

      recordStudySession: (minutes) => {
        const todayKey = getTodayKey();

        set((state) => {
          const existingIndex = state.dailyStats.findIndex(
            (s) => s.date === todayKey
          );

          let newStats: DailyStats[];

          if (existingIndex >= 0) {
            newStats = state.dailyStats.map((s, i) =>
              i === existingIndex
                ? {
                    ...s,
                    sessionsCompleted: s.sessionsCompleted + 1,
                    minutesStudied: s.minutesStudied + minutes,
                  }
                : s
            );
          } else {
            newStats = [
              ...state.dailyStats,
              {
                date: todayKey,
                sessionsCompleted: 1,
                minutesStudied: minutes,
                quizzesTaken: 0,
                averageQuizScore: 0,
              },
            ];
          }

          return { dailyStats: newStats, lastActiveDate: todayKey };
        });

        // Update streak after recording
        get().updateStreak();
      },

      recordQuizCompletion: (score) => {
        const todayKey = getTodayKey();

        set((state) => {
          const existingIndex = state.dailyStats.findIndex(
            (s) => s.date === todayKey
          );

          let newStats: DailyStats[];

          if (existingIndex >= 0) {
            const existing = state.dailyStats[existingIndex];
            const totalQuizzes = existing.quizzesTaken + 1;
            const newAverage =
              (existing.averageQuizScore * existing.quizzesTaken + score) /
              totalQuizzes;

            newStats = state.dailyStats.map((s, i) =>
              i === existingIndex
                ? {
                    ...s,
                    quizzesTaken: totalQuizzes,
                    averageQuizScore: Math.round(newAverage),
                  }
                : s
            );
          } else {
            newStats = [
              ...state.dailyStats,
              {
                date: todayKey,
                sessionsCompleted: 0,
                minutesStudied: 0,
                quizzesTaken: 1,
                averageQuizScore: score,
              },
            ];
          }

          return { dailyStats: newStats, lastActiveDate: todayKey };
        });

        get().updateStreak();
      },

      getTodayStats: () => {
        const todayKey = getTodayKey();
        const stats = get().dailyStats.find((s) => s.date === todayKey);
        return (
          stats || {
            date: todayKey,
            sessionsCompleted: 0,
            minutesStudied: 0,
            quizzesTaken: 0,
            averageQuizScore: 0,
          }
        );
      },

      getWeekStats: () => {
        const stats = get().dailyStats;
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        const weekAgoKey = weekAgo.toISOString().split("T")[0];

        return stats.filter((s) => s.date >= weekAgoKey).sort((a, b) => a.date.localeCompare(b.date));
      },

      getMonthStats: () => {
        const stats = get().dailyStats;
        const monthAgo = new Date();
        monthAgo.setDate(monthAgo.getDate() - 30);
        const monthAgoKey = monthAgo.toISOString().split("T")[0];

        return stats.filter((s) => s.date >= monthAgoKey).sort((a, b) => a.date.localeCompare(b.date));
      },

      updateStreak: () => {
        const todayKey = getTodayKey();
        const yesterdayKey = getYesterdayKey();
        const { lastActiveDate, currentStreak, longestStreak } = get();

        let newStreak = currentStreak;

        if (lastActiveDate === todayKey) {
          // Already updated today, keep current streak
          newStreak = Math.max(currentStreak, 1);
        } else if (lastActiveDate === yesterdayKey) {
          // Consecutive day - increment streak
          newStreak = currentStreak + 1;
        } else if (lastActiveDate === null || lastActiveDate < yesterdayKey) {
          // Streak broken - reset to 1
          newStreak = 1;
        }

        set({
          currentStreak: newStreak,
          longestStreak: Math.max(longestStreak, newStreak),
          lastActiveDate: todayKey,
        });
      },
    }),
    {
      name: "dost-stats",
    }
  )
);
