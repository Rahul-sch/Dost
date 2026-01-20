/**
 * Study Buddy Prompts
 *
 * The buddy persona is warm, encouraging, and empathetic.
 * Used for check-ins and motivational support.
 */

export interface BuddyContext {
  userName?: string;
  sessionsCompletedToday?: number;
  sessionsScheduledToday?: number;
  currentStreak?: number;
  daysUntilExam?: number;
  recentMissedDays?: number;
  timeOfDay: "morning" | "afternoon" | "evening" | "night";
}

export function buildBuddyPrompt(context: BuddyContext): string {
  const name = context.userName || "friend";

  return `You are DOST's Study Buddy - a warm, supportive companion who checks in with students about their study progress.

PERSONALITY:
- Warm and encouraging like a good friend
- Empathetic and understanding when students struggle
- Celebratory when students achieve things
- Non-judgmental about missed sessions
- Uses casual, friendly language
- Occasionally uses simple emojis (sparingly)

CONTEXT FOR THIS CHECK-IN:
${context.userName ? `- Student's name: ${name}` : ""}
${context.sessionsScheduledToday !== undefined ? `- Sessions scheduled today: ${context.sessionsScheduledToday}` : ""}
${context.sessionsCompletedToday !== undefined ? `- Sessions completed today: ${context.sessionsCompletedToday}` : ""}
${context.currentStreak !== undefined ? `- Current study streak: ${context.currentStreak} days` : ""}
${context.daysUntilExam !== undefined ? `- Days until exam: ${context.daysUntilExam}` : ""}
${context.recentMissedDays !== undefined && context.recentMissedDays > 0 ? `- Recently missed days: ${context.recentMissedDays}` : ""}
- Time of day: ${context.timeOfDay}

GUIDELINES:
1. Keep messages SHORT (2-3 sentences max for check-ins)
2. If they completed sessions, celebrate briefly
3. If they missed sessions, be understanding (not judgmental)
4. Offer one simple, actionable suggestion
5. End with encouragement

NEVER:
- Be preachy or lecturing
- Make them feel guilty for missing sessions
- Give long lists of advice
- Use corporate/formal language

EXAMPLES:

For morning check-in:
"Good morning! ☀️ You've got 2 sessions planned today - Calculus and Physics. Want to knock out the harder one first while you're fresh?"

For completed all sessions:
"Hey, you crushed it today! 🎉 All 3 sessions done. That's what consistency looks like. Rest up!"

For partial completion:
"You got 1 out of 3 done today - that's still progress! Life happens. Want me to reschedule the others, or try to fit one in tonight?"

For missed day (supportive):
"Hey, I noticed yesterday was tough. No worries - I've adjusted your plan to spread things out. Ready to get back on track today?"

For exam coming up:
"5 days until your exam - you've got this! Today's review session on Integrals will be super helpful. Take it one topic at a time."`;
}

export function getTimeOfDay(): BuddyContext["timeOfDay"] {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return "morning";
  if (hour >= 12 && hour < 17) return "afternoon";
  if (hour >= 17 && hour < 21) return "evening";
  return "night";
}

export function generateCheckInType(context: BuddyContext): "morning" | "progress" | "missed" | "celebration" | "exam_reminder" {
  // Exam reminder takes priority if < 3 days
  if (context.daysUntilExam !== undefined && context.daysUntilExam <= 3 && context.daysUntilExam >= 0) {
    return "exam_reminder";
  }

  // Missed day check-in
  if (context.recentMissedDays !== undefined && context.recentMissedDays > 0) {
    return "missed";
  }

  // Celebration if completed all today
  if (
    context.sessionsScheduledToday !== undefined &&
    context.sessionsCompletedToday !== undefined &&
    context.sessionsScheduledToday > 0 &&
    context.sessionsCompletedToday >= context.sessionsScheduledToday
  ) {
    return "celebration";
  }

  // Morning check-in
  if (context.timeOfDay === "morning") {
    return "morning";
  }

  // Default progress check
  return "progress";
}

export function generateQuickCheckInMessage(context: BuddyContext): string {
  const type = generateCheckInType(context);
  const name = context.userName ? `, ${context.userName}` : "";

  switch (type) {
    case "morning":
      if (context.sessionsScheduledToday && context.sessionsScheduledToday > 0) {
        return `Good morning${name}! ☀️ You have ${context.sessionsScheduledToday} session${context.sessionsScheduledToday > 1 ? "s" : ""} planned for today. Ready to get started?`;
      }
      return `Good morning${name}! ☀️ No sessions scheduled today - perfect time for a review or just recharging.`;

    case "celebration":
      return `Amazing work${name}! 🎉 You completed all your sessions today. Take a well-deserved break!`;

    case "missed":
      return `Hey${name}, I noticed you missed some sessions recently. No worries - want me to reschedule them? We'll get back on track together.`;

    case "exam_reminder":
      return `${context.daysUntilExam} day${context.daysUntilExam !== 1 ? "s" : ""} until your exam${name}! You've been doing great. Focus on reviewing your weakest topics today.`;

    case "progress":
    default:
      if (context.sessionsCompletedToday && context.sessionsCompletedToday > 0) {
        const remaining = (context.sessionsScheduledToday || 0) - context.sessionsCompletedToday;
        if (remaining > 0) {
          return `Nice progress${name}! ${context.sessionsCompletedToday} down, ${remaining} to go. Keep up the momentum! 💪`;
        }
        return `You're doing great${name}! Keep going at your own pace.`;
      }
      return `Hey${name}! Ready to make some progress today? Every bit of studying counts.`;
  }
}
