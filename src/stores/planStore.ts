import { create } from "zustand";
import { persist } from "zustand/middleware";
import { StudyPlan, Topic, StudySession, GeneratePlanInput } from "@/types/plan";
import { generateStudyPlan } from "@/lib/scheduler/generatePlan";
import { rebalancePlan, generateRescheduleMessage } from "@/lib/scheduler/reschedule";
import { useStatsStore } from "./statsStore";

interface PlanStore {
  plans: StudyPlan[];
  sessions: StudySession[];
  isLoading: boolean;

  // Actions
  createPlan: (input: {
    title: string;
    examDate: Date;
    topics: { name: string; confidence: number; estimatedHours?: number }[];
    hoursPerDay: number;
    availableDays: string[];
  }) => StudyPlan;

  getPlan: (planId: string) => StudyPlan | undefined;
  getSessionsForPlan: (planId: string) => StudySession[];
  getTodaysSessions: () => StudySession[];

  updateSession: (sessionId: string, updates: Partial<StudySession>) => void;
  completeSession: (sessionId: string) => void;
  skipSession: (sessionId: string) => void;

  rescheduleAll: (planId: string) => { message: string };

  deletePlan: (planId: string) => void;
}

export const usePlanStore = create<PlanStore>()(
  persist(
    (set, get) => ({
      plans: [],
      sessions: [],
      isLoading: false,

      createPlan: (input) => {
        const planId = `plan-${Date.now()}`;

        // Create topics with IDs
        const topics: Topic[] = input.topics.map((t, i) => ({
          id: `topic-${planId}-${i}`,
          name: t.name,
          confidenceLevel: t.confidence,
          priority: 6 - t.confidence,
          estimatedHours: t.estimatedHours || (6 - t.confidence) * 1.5,
          hoursStudied: 0,
          status: "pending" as const,
        }));

        // Generate sessions
        const generated = generateStudyPlan({
          title: input.title,
          examDate: input.examDate,
          startDate: new Date(),
          topics: topics.map((t) => ({
            id: t.id,
            name: t.name,
            confidence: t.confidenceLevel,
            estimatedHours: t.estimatedHours,
          })),
          hoursPerDay: input.hoursPerDay,
          availableDays: input.availableDays,
        });

        // Create plan
        const plan: StudyPlan = {
          id: planId,
          title: input.title,
          examDate: input.examDate,
          status: "active",
          availableDays: input.availableDays,
          hoursPerDay: input.hoursPerDay,
          preferredTime: "flexible",
          topics,
          sessions: [],
          totalSessionsPlanned: generated.summary.totalSessions,
          sessionsCompleted: 0,
        };

        // Create sessions with IDs
        const newSessions: StudySession[] = generated.sessions.map((s, i) => ({
          id: `session-${planId}-${i}`,
          planId,
          topicId: s.topicId,
          topicName: s.topicName,
          scheduledDate: s.scheduledDate,
          durationMinutes: s.durationMinutes,
          status: "scheduled" as const,
          type: s.type,
        }));

        set((state) => ({
          plans: [...state.plans, plan],
          sessions: [...state.sessions, ...newSessions],
        }));

        return plan;
      },

      getPlan: (planId) => {
        return get().plans.find((p) => p.id === planId);
      },

      getSessionsForPlan: (planId) => {
        return get().sessions.filter((s) => s.planId === planId);
      },

      getTodaysSessions: () => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        return get().sessions.filter((s) => {
          const sessionDate = new Date(s.scheduledDate);
          return (
            sessionDate >= today &&
            sessionDate < tomorrow &&
            s.status === "scheduled"
          );
        });
      },

      updateSession: (sessionId, updates) => {
        set((state) => ({
          sessions: state.sessions.map((s) =>
            s.id === sessionId ? { ...s, ...updates } : s
          ),
        }));
      },

      completeSession: (sessionId) => {
        const session = get().sessions.find((s) => s.id === sessionId);
        if (!session) return;

        const confidenceIncrease = 0.2; // Increase confidence by 0.2 per session

        // Record stats for analytics
        useStatsStore.getState().recordStudySession(session.durationMinutes);

        set((state) => ({
          sessions: state.sessions.map((s) =>
            s.id === sessionId
              ? { ...s, status: "completed" as const, completedAt: new Date() }
              : s
          ),
          plans: state.plans.map((p) => {
            if (p.id === session.planId) {
              // Update topic confidence and hours studied
              const updatedTopics = p.topics.map((t) => {
                if (t.id === session.topicId) {
                  const newConfidence = Math.min(5, t.confidenceLevel + confidenceIncrease);
                  return {
                    ...t,
                    confidenceLevel: Math.round(newConfidence * 10) / 10,
                    hoursStudied: t.hoursStudied + session.durationMinutes / 60,
                    status: newConfidence >= 4 ? ("completed" as const) : t.status,
                  };
                }
                return t;
              });

              return {
                ...p,
                topics: updatedTopics,
                sessionsCompleted: p.sessionsCompleted + 1,
              };
            }
            return p;
          }),
        }));
      },

      skipSession: (sessionId) => {
        set((state) => ({
          sessions: state.sessions.map((s) =>
            s.id === sessionId ? { ...s, status: "skipped" as const } : s
          ),
        }));
      },

      rescheduleAll: (planId) => {
        const plan = get().getPlan(planId);
        if (!plan) return { message: "Plan not found" };

        const planSessions = get().getSessionsForPlan(planId);

        const result = rebalancePlan(
          planSessions,
          plan.examDate,
          plan.hoursPerDay,
          plan.availableDays
        );

        // Update sessions in store
        set((state) => ({
          sessions: [
            ...state.sessions.filter((s) => s.planId !== planId),
            ...result.updatedSessions,
          ],
        }));

        return {
          message: generateRescheduleMessage(
            result.rescheduledCount,
            result.failedCount
          ),
        };
      },

      deletePlan: (planId) => {
        set((state) => ({
          plans: state.plans.filter((p) => p.id !== planId),
          sessions: state.sessions.filter((s) => s.planId !== planId),
        }));
      },
    }),
    {
      name: "dost-plans",
    }
  )
);
