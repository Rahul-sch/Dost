import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface StudyGoal {
  id: string;
  type: "daily_minutes" | "weekly_sessions" | "streak_days" | "quiz_score" | "cards_reviewed";
  target: number;
  current: number;
  period: "daily" | "weekly" | "monthly" | "total";
  createdAt: Date;
  completedAt?: Date;
  isActive: boolean;
}

interface GoalStore {
  goals: StudyGoal[];
  dailyMinutesGoal: number;
  weeklySessionsGoal: number;

  // Actions
  setDailyMinutesGoal: (minutes: number) => void;
  setWeeklySessionsGoal: (sessions: number) => void;
  createGoal: (goal: Omit<StudyGoal, "id" | "createdAt" | "current">) => StudyGoal;
  updateGoalProgress: (goalId: string, progress: number) => void;
  completeGoal: (goalId: string) => void;
  deleteGoal: (goalId: string) => void;
  getActiveGoals: () => StudyGoal[];
  getDailyProgress: (minutesStudied: number) => { target: number; current: number; percentage: number };
  getWeeklyProgress: (sessionsCompleted: number) => { target: number; current: number; percentage: number };
}

export const useGoalStore = create<GoalStore>()(
  persist(
    (set, get) => ({
      goals: [],
      dailyMinutesGoal: 60, // Default: 1 hour per day
      weeklySessionsGoal: 5, // Default: 5 sessions per week

      setDailyMinutesGoal: (minutes) => {
        set({ dailyMinutesGoal: minutes });
      },

      setWeeklySessionsGoal: (sessions) => {
        set({ weeklySessionsGoal: sessions });
      },

      createGoal: (goalData) => {
        const goal: StudyGoal = {
          ...goalData,
          id: `goal-${Date.now()}`,
          createdAt: new Date(),
          current: 0,
        };

        set((state) => ({
          goals: [...state.goals, goal],
        }));

        return goal;
      },

      updateGoalProgress: (goalId, progress) => {
        set((state) => ({
          goals: state.goals.map((g) =>
            g.id === goalId
              ? {
                  ...g,
                  current: progress,
                  completedAt: progress >= g.target ? new Date() : undefined,
                }
              : g
          ),
        }));
      },

      completeGoal: (goalId) => {
        set((state) => ({
          goals: state.goals.map((g) =>
            g.id === goalId
              ? { ...g, completedAt: new Date(), isActive: false }
              : g
          ),
        }));
      },

      deleteGoal: (goalId) => {
        set((state) => ({
          goals: state.goals.filter((g) => g.id !== goalId),
        }));
      },

      getActiveGoals: () => {
        return get().goals.filter((g) => g.isActive && !g.completedAt);
      },

      getDailyProgress: (minutesStudied) => {
        const target = get().dailyMinutesGoal;
        const percentage = Math.min(100, Math.round((minutesStudied / target) * 100));
        return { target, current: minutesStudied, percentage };
      },

      getWeeklyProgress: (sessionsCompleted) => {
        const target = get().weeklySessionsGoal;
        const percentage = Math.min(100, Math.round((sessionsCompleted / target) * 100));
        return { target, current: sessionsCompleted, percentage };
      },
    }),
    {
      name: "dost-goals",
    }
  )
);
