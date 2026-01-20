"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { usePlanStore } from "@/stores/planStore";
import { useCheckinStore } from "@/stores/checkinStore";
import {
  generateQuickCheckInMessage,
  generateCheckInType,
  getTimeOfDay,
  BuddyContext,
} from "@/lib/ai/prompts/buddy";
import { differenceInDays } from "date-fns";

export function CheckinBanner() {
  const [isVisible, setIsVisible] = useState(false);
  const [message, setMessage] = useState("");

  const plans = usePlanStore((state) => state.plans);
  const todaySessions = usePlanStore((state) => state.getTodaysSessions());
  const sessions = usePlanStore((state) => state.sessions);

  const shouldShowCheckin = useCheckinStore((state) => state.shouldShowCheckin);
  const addCheckin = useCheckinStore((state) => state.addCheckin);
  const markTodayCheckedIn = useCheckinStore((state) => state.markTodayCheckedIn);
  const activeCheckin = useCheckinStore((state) => state.getActiveCheckin);
  const dismissCheckin = useCheckinStore((state) => state.dismissCheckin);

  useEffect(() => {
    // Don't show if no plans
    if (plans.length === 0) {
      setIsVisible(false);
      return;
    }

    // Check if we should show a new check-in
    if (!shouldShowCheckin()) {
      // Check for active undismissed checkin
      const active = activeCheckin();
      if (active) {
        setMessage(active.message);
        setIsVisible(true);
      }
      return;
    }

    // Build context
    const completedToday = sessions.filter(
      (s) =>
        s.status === "completed" &&
        s.completedAt &&
        new Date(s.completedAt).toDateString() === new Date().toDateString()
    ).length;

    // Find nearest exam
    let daysUntilExam: number | undefined;
    for (const plan of plans) {
      const days = differenceInDays(new Date(plan.examDate), new Date());
      if (days >= 0 && (daysUntilExam === undefined || days < daysUntilExam)) {
        daysUntilExam = days;
      }
    }

    // Count recent missed days (sessions scheduled in past that weren't completed)
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const threeDaysAgo = new Date(today);
    threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);

    const missedSessions = sessions.filter((s) => {
      const sessionDate = new Date(s.scheduledDate);
      sessionDate.setHours(0, 0, 0, 0);
      return (
        s.status === "scheduled" &&
        sessionDate < today &&
        sessionDate >= threeDaysAgo
      );
    });

    const recentMissedDays = missedSessions.length > 0 ? 1 : 0; // Simplified

    const context: BuddyContext = {
      sessionsScheduledToday: todaySessions.length,
      sessionsCompletedToday: completedToday,
      daysUntilExam,
      recentMissedDays,
      timeOfDay: getTimeOfDay(),
    };

    const generatedMessage = generateQuickCheckInMessage(context);
    const checkInType = generateCheckInType(context);

    // Add to store
    addCheckin({
      date: new Date(),
      type: checkInType,
      message: generatedMessage,
    });

    markTodayCheckedIn();
    setMessage(generatedMessage);
    setIsVisible(true);
  }, [plans.length]);

  const handleDismiss = () => {
    const active = activeCheckin();
    if (active) {
      dismissCheckin(active.id);
    }
    setIsVisible(false);
  };

  if (!isVisible || !message) {
    return null;
  }

  return (
    <div className="bg-gradient-to-r from-blue-50 to-purple-50 border-b border-blue-100 px-4 py-3">
      <div className="max-w-4xl mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="text-2xl">🎓</span>
          <p className="text-sm text-gray-700">{message}</p>
        </div>
        <Button variant="ghost" size="sm" onClick={handleDismiss}>
          Dismiss
        </Button>
      </div>
    </div>
  );
}
