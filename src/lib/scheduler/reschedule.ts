import { addDays, format, isAfter, isBefore, startOfDay } from "date-fns";
import { StudySession } from "@/types/plan";

interface RescheduleResult {
  success: boolean;
  newDate?: Date;
  reason: string;
}

/**
 * Find the next available day with capacity for rescheduling
 */
export function findNextAvailableDay(
  fromDate: Date,
  examDate: Date,
  existingSessions: StudySession[],
  maxHoursPerDay: number,
  availableDays: string[]
): Date | null {
  const dayMap: Record<string, number> = {
    sun: 0, mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6,
  };
  const availableDayNumbers = availableDays.map((d) => dayMap[d.toLowerCase()]);

  // Calculate load per day
  const loadByDay = new Map<string, number>();
  for (const session of existingSessions) {
    if (session.status === "scheduled") {
      const dateKey = format(session.scheduledDate, "yyyy-MM-dd");
      const currentLoad = loadByDay.get(dateKey) || 0;
      loadByDay.set(dateKey, currentLoad + session.durationMinutes / 60);
    }
  }

  // Search for available day
  let currentDate = startOfDay(fromDate);
  const lastPossibleDay = addDays(examDate, -1);

  while (isBefore(currentDate, lastPossibleDay)) {
    const dayOfWeek = currentDate.getDay();

    // Check if this day is available
    if (availableDayNumbers.includes(dayOfWeek)) {
      const dateKey = format(currentDate, "yyyy-MM-dd");
      const dayLoad = loadByDay.get(dateKey) || 0;

      // Check if there's capacity
      if (dayLoad < maxHoursPerDay) {
        return currentDate;
      }
    }

    currentDate = addDays(currentDate, 1);
  }

  return null;
}

/**
 * Reschedule a single missed session
 */
export function rescheduleSession(
  session: StudySession,
  existingSessions: StudySession[],
  examDate: Date,
  maxHoursPerDay: number,
  availableDays: string[]
): RescheduleResult {
  const today = startOfDay(new Date());

  // Can't reschedule if exam is today or passed
  if (!isBefore(today, examDate)) {
    return {
      success: false,
      reason: "Exam date has passed or is today",
    };
  }

  // Find next available day
  const newDate = findNextAvailableDay(
    today,
    examDate,
    existingSessions,
    maxHoursPerDay,
    availableDays
  );

  if (!newDate) {
    return {
      success: false,
      reason: "No available days with capacity before the exam",
    };
  }

  return {
    success: true,
    newDate,
    reason: `Rescheduled to ${format(newDate, "MMM d")}`,
  };
}

/**
 * Detect missed sessions (scheduled for past dates, not completed)
 */
export function detectMissedSessions(sessions: StudySession[]): StudySession[] {
  const today = startOfDay(new Date());

  return sessions.filter((session) => {
    const sessionDate = startOfDay(new Date(session.scheduledDate));
    return (
      session.status === "scheduled" &&
      isBefore(sessionDate, today)
    );
  });
}

/**
 * Rebalance entire plan after multiple missed days
 */
export function rebalancePlan(
  sessions: StudySession[],
  examDate: Date,
  maxHoursPerDay: number,
  availableDays: string[]
): {
  updatedSessions: StudySession[];
  rescheduledCount: number;
  failedCount: number;
} {
  const today = startOfDay(new Date());
  const missedSessions = detectMissedSessions(sessions);

  if (missedSessions.length === 0) {
    return {
      updatedSessions: sessions,
      rescheduledCount: 0,
      failedCount: 0,
    };
  }

  // Get future scheduled sessions (excluding missed ones)
  const futureSessions = sessions.filter((s) => {
    const sessionDate = startOfDay(new Date(s.scheduledDate));
    return s.status === "scheduled" && !isBefore(sessionDate, today);
  });

  let rescheduledCount = 0;
  let failedCount = 0;
  const updatedSessions: StudySession[] = [];

  // Copy completed and future sessions as-is
  for (const session of sessions) {
    if (session.status === "completed" || session.status === "skipped") {
      updatedSessions.push(session);
    } else if (!missedSessions.includes(session)) {
      updatedSessions.push(session);
    }
  }

  // Try to reschedule each missed session
  for (const missedSession of missedSessions) {
    const result = rescheduleSession(
      missedSession,
      [...updatedSessions, ...futureSessions],
      examDate,
      maxHoursPerDay * 1.1, // Allow slight overload for catch-up
      availableDays
    );

    if (result.success && result.newDate) {
      updatedSessions.push({
        ...missedSession,
        scheduledDate: result.newDate,
        status: "scheduled",
      });
      rescheduledCount++;
    } else {
      // Mark as skipped if can't reschedule
      updatedSessions.push({
        ...missedSession,
        status: "skipped",
      });
      failedCount++;
    }
  }

  // Sort by date
  updatedSessions.sort(
    (a, b) =>
      new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime()
  );

  return {
    updatedSessions,
    rescheduledCount,
    failedCount,
  };
}

/**
 * Generate a friendly message about rescheduling
 */
export function generateRescheduleMessage(
  rescheduledCount: number,
  failedCount: number
): string {
  if (rescheduledCount === 0 && failedCount === 0) {
    return "All caught up! No sessions to reschedule.";
  }

  const parts: string[] = [];

  if (rescheduledCount > 0) {
    parts.push(
      rescheduledCount === 1
        ? "I've moved 1 session to a day with more room"
        : `I've moved ${rescheduledCount} sessions to days with more room`
    );
  }

  if (failedCount > 0) {
    parts.push(
      failedCount === 1
        ? "1 session couldn't be rescheduled (not enough time before the exam)"
        : `${failedCount} sessions couldn't be rescheduled (not enough time before the exam)`
    );
  }

  return parts.join(". ") + ".";
}
