import { addDays, differenceInDays, format, isWeekend, getDay } from "date-fns";
import { GeneratePlanInput, GeneratedPlan, StudySession } from "@/types/plan";

const DAY_MAP: Record<string, number> = {
  sun: 0,
  mon: 1,
  tue: 2,
  wed: 3,
  thu: 4,
  fri: 5,
  sat: 6,
};

/**
 * Get all available study days between start and exam date
 */
function getAvailableDays(
  startDate: Date,
  examDate: Date,
  availableDays: string[]
): Date[] {
  const days: Date[] = [];
  const availableDayNumbers = availableDays.map((d) => DAY_MAP[d.toLowerCase()]);

  let currentDate = new Date(startDate);
  // Leave the last day before exam for final review
  const lastStudyDay = addDays(examDate, -1);

  while (currentDate <= lastStudyDay) {
    const dayOfWeek = getDay(currentDate);
    if (availableDayNumbers.includes(dayOfWeek)) {
      days.push(new Date(currentDate));
    }
    currentDate = addDays(currentDate, 1);
  }

  return days;
}

/**
 * Calculate priority score for a topic
 * Lower confidence = higher priority
 */
function calculatePriority(confidence: number, estimatedHours: number): number {
  // Base priority from confidence (1-5 confidence → 5-1 priority)
  const confidencePriority = 6 - confidence;

  // Weight by estimated hours (more hours = higher priority)
  const hoursWeight = Math.min(estimatedHours / 2, 2);

  return confidencePriority * (1 + hoursWeight * 0.3);
}

/**
 * Generate a study plan based on input parameters
 */
export function generateStudyPlan(input: GeneratePlanInput): GeneratedPlan {
  const { examDate, startDate, topics, hoursPerDay, availableDays } = input;

  // Step 1: Get available study days
  const studyDays = getAvailableDays(startDate, examDate, availableDays);
  const totalDays = studyDays.length;

  if (totalDays === 0) {
    return {
      sessions: [],
      summary: {
        totalSessions: 0,
        totalHours: 0,
        daysUsed: 0,
        bufferDays: 0,
      },
    };
  }

  // Step 2: Calculate priority and estimated hours for each topic
  const topicsWithPriority = topics.map((topic) => {
    const estimatedHours = topic.estimatedHours || (6 - topic.confidence) * 1.5;
    return {
      ...topic,
      priority: calculatePriority(topic.confidence, estimatedHours),
      estimatedHours,
    };
  });

  // Step 3: Calculate total hours needed
  const totalHoursNeeded = topicsWithPriority.reduce(
    (sum, t) => sum + t.estimatedHours,
    0
  );

  // Step 4: Calculate available hours (with 15% buffer for catch-up)
  const bufferPercentage = 0.15;
  const usableDays = Math.floor(totalDays * (1 - bufferPercentage));
  const totalHoursAvailable = usableDays * hoursPerDay;

  // Step 5: Scale if not enough time
  const scaleFactor =
    totalHoursAvailable < totalHoursNeeded
      ? totalHoursAvailable / totalHoursNeeded
      : 1;

  // Step 6: Sort topics by priority (highest first)
  const sortedTopics = [...topicsWithPriority].sort(
    (a, b) => b.priority - a.priority
  );

  // Step 7: Create sessions
  const sessions: Omit<StudySession, "id" | "planId">[] = [];
  const sessionDuration = 45; // 45-minute sessions
  const sessionsPerHour = 60 / sessionDuration;

  let currentDayIndex = 0;
  let hoursUsedToday = 0;

  for (const topic of sortedTopics) {
    const scaledHours = topic.estimatedHours * scaleFactor;
    const sessionCount = Math.max(1, Math.round(scaledHours * sessionsPerHour));

    for (let i = 0; i < sessionCount; i++) {
      // Find next day with capacity
      while (
        hoursUsedToday >= hoursPerDay &&
        currentDayIndex < usableDays - 1
      ) {
        currentDayIndex++;
        hoursUsedToday = 0;
      }

      if (currentDayIndex >= usableDays) break;

      // Determine session type
      let type: "new_material" | "review" | "practice";
      if (i === 0) {
        type = "new_material";
      } else if (i === sessionCount - 1 && sessionCount > 2) {
        type = "review";
      } else {
        type = "practice";
      }

      sessions.push({
        topicId: topic.id,
        topicName: topic.name,
        scheduledDate: studyDays[currentDayIndex],
        durationMinutes: sessionDuration,
        status: "scheduled",
        type,
      });

      hoursUsedToday += sessionDuration / 60;
    }
  }

  // Step 8: Add final review sessions in the last few days
  const reviewStartIndex = Math.max(0, usableDays - Math.ceil(totalDays * 0.1));
  const reviewDays = studyDays.slice(reviewStartIndex, usableDays);

  // Add one quick review session per topic in the final days
  let reviewDayIndex = 0;
  for (const topic of sortedTopics.slice(0, Math.min(sortedTopics.length, reviewDays.length * 2))) {
    if (reviewDayIndex >= reviewDays.length) break;

    sessions.push({
      topicId: topic.id,
      topicName: topic.name,
      scheduledDate: reviewDays[reviewDayIndex % reviewDays.length],
      durationMinutes: 20, // Shorter review sessions
      status: "scheduled",
      type: "review",
    });

    reviewDayIndex++;
  }

  // Sort sessions by date
  sessions.sort(
    (a, b) => new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime()
  );

  return {
    sessions,
    summary: {
      totalSessions: sessions.length,
      totalHours: sessions.reduce((sum, s) => sum + s.durationMinutes / 60, 0),
      daysUsed: usableDays,
      bufferDays: totalDays - usableDays,
    },
  };
}

/**
 * Format a generated plan for display
 */
export function formatPlanSummary(plan: GeneratedPlan): string {
  const { sessions, summary } = plan;

  if (sessions.length === 0) {
    return "No sessions could be scheduled. Please check your available days and exam date.";
  }

  const sessionsByTopic = sessions.reduce((acc, s) => {
    const topic = s.topicName || "Unknown";
    acc[topic] = (acc[topic] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const lines = [
    `📅 ${summary.totalSessions} sessions over ${summary.daysUsed} days`,
    `⏱️ ${summary.totalHours.toFixed(1)} total hours`,
    `🔄 ${summary.bufferDays} buffer days for catch-up`,
    "",
    "Sessions per topic:",
    ...Object.entries(sessionsByTopic).map(
      ([topic, count]) => `  • ${topic}: ${count} sessions`
    ),
  ];

  return lines.join("\n");
}
