import { StudyPlan, StudySession, Topic } from "@/types/plan";
import { Quiz, QuizAttempt } from "@/types/quiz";
import { DailyStats } from "@/stores/statsStore";
import { format } from "date-fns";

interface ExportData {
  plans: StudyPlan[];
  sessions: StudySession[];
  quizzes: Quiz[];
  stats: DailyStats[];
  currentStreak: number;
  longestStreak: number;
}

// Generate Notion-compatible markdown for a study plan
export function generatePlanMarkdown(plan: StudyPlan, sessions: StudySession[]): string {
  const lines: string[] = [];

  lines.push(`# 📚 ${plan.title}`);
  lines.push("");
  lines.push(`**Exam Date:** ${format(new Date(plan.examDate), "MMMM d, yyyy")}`);
  lines.push(`**Status:** ${plan.status === "active" ? "🟢 Active" : plan.status === "completed" ? "✅ Completed" : "⏸️ Paused"}`);
  lines.push(`**Progress:** ${plan.sessionsCompleted}/${plan.totalSessionsPlanned} sessions`);
  lines.push("");

  // Topics section
  lines.push("## 📋 Topics");
  lines.push("");
  lines.push("| Topic | Confidence | Status | Hours Studied |");
  lines.push("|-------|------------|--------|---------------|");

  plan.topics.forEach((topic) => {
    const confidence = "⭐".repeat(Math.floor(topic.confidenceLevel)) +
      (topic.confidenceLevel % 1 >= 0.5 ? "½" : "");
    const statusEmoji = topic.status === "completed" ? "✅" :
      topic.status === "in_progress" ? "🔄" : "⏳";
    lines.push(`| ${topic.name} | ${confidence} (${topic.confidenceLevel}/5) | ${statusEmoji} ${topic.status} | ${topic.hoursStudied.toFixed(1)}h |`);
  });

  lines.push("");

  // Sessions section
  lines.push("## 📅 Study Sessions");
  lines.push("");

  const scheduledSessions = sessions.filter((s) => s.status === "scheduled");
  const completedSessions = sessions.filter((s) => s.status === "completed");
  const skippedSessions = sessions.filter((s) => s.status === "skipped");

  if (completedSessions.length > 0) {
    lines.push("### ✅ Completed Sessions");
    lines.push("");
    completedSessions.slice(-10).forEach((session) => {
      lines.push(`- [x] **${session.topicName}** - ${format(new Date(session.scheduledDate), "MMM d")} (${session.durationMinutes} min)`);
    });
    if (completedSessions.length > 10) {
      lines.push(`- ... and ${completedSessions.length - 10} more completed sessions`);
    }
    lines.push("");
  }

  if (scheduledSessions.length > 0) {
    lines.push("### 📆 Upcoming Sessions");
    lines.push("");
    scheduledSessions.slice(0, 10).forEach((session) => {
      lines.push(`- [ ] **${session.topicName}** - ${format(new Date(session.scheduledDate), "MMM d")} (${session.durationMinutes} min)`);
    });
    if (scheduledSessions.length > 10) {
      lines.push(`- ... and ${scheduledSessions.length - 10} more scheduled sessions`);
    }
    lines.push("");
  }

  if (skippedSessions.length > 0) {
    lines.push(`### ⏭️ Skipped Sessions: ${skippedSessions.length}`);
    lines.push("");
  }

  return lines.join("\n");
}

// Generate markdown for analytics/stats
export function generateStatsMarkdown(
  stats: DailyStats[],
  currentStreak: number,
  longestStreak: number
): string {
  const lines: string[] = [];

  lines.push("# 📊 Study Analytics");
  lines.push("");
  lines.push(`**Current Streak:** 🔥 ${currentStreak} days`);
  lines.push(`**Longest Streak:** 🏆 ${longestStreak} days`);
  lines.push("");

  // Weekly summary
  const weekStats = stats.slice(-7);
  const totalMinutes = weekStats.reduce((sum, s) => sum + s.minutesStudied, 0);
  const totalSessions = weekStats.reduce((sum, s) => sum + s.sessionsCompleted, 0);
  const totalQuizzes = weekStats.reduce((sum, s) => sum + s.quizzesTaken, 0);

  lines.push("## 📈 Weekly Summary");
  lines.push("");
  lines.push(`- **Total Study Time:** ${Math.floor(totalMinutes / 60)}h ${totalMinutes % 60}m`);
  lines.push(`- **Sessions Completed:** ${totalSessions}`);
  lines.push(`- **Quizzes Taken:** ${totalQuizzes}`);
  lines.push(`- **Days Active:** ${weekStats.length}`);
  lines.push("");

  // Daily breakdown
  lines.push("## 📅 Daily Activity");
  lines.push("");
  lines.push("| Date | Sessions | Time | Quizzes | Score |");
  lines.push("|------|----------|------|---------|-------|");

  stats.slice(-14).reverse().forEach((day) => {
    const hours = Math.floor(day.minutesStudied / 60);
    const mins = day.minutesStudied % 60;
    const timeStr = hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
    const scoreStr = day.quizzesTaken > 0 ? `${day.averageQuizScore}%` : "-";
    lines.push(`| ${format(new Date(day.date), "MMM d")} | ${day.sessionsCompleted} | ${timeStr} | ${day.quizzesTaken} | ${scoreStr} |`);
  });

  lines.push("");

  return lines.join("\n");
}

// Generate markdown for quizzes
export function generateQuizzesMarkdown(quizzes: Quiz[]): string {
  const lines: string[] = [];

  lines.push("# 📝 Quiz Results");
  lines.push("");

  if (quizzes.length === 0) {
    lines.push("*No quizzes taken yet.*");
    return lines.join("\n");
  }

  const completedQuizzes = quizzes.filter((q) => q.score !== undefined);
  const avgScore = completedQuizzes.length > 0
    ? Math.round(completedQuizzes.reduce((sum, q) => sum + (q.score || 0), 0) / completedQuizzes.length)
    : 0;

  lines.push(`**Total Quizzes:** ${quizzes.length}`);
  lines.push(`**Average Score:** ${avgScore}%`);
  lines.push("");

  lines.push("## 📋 Quiz History");
  lines.push("");
  lines.push("| Quiz | Topic | Questions | Score | Date |");
  lines.push("|------|-------|-----------|-------|------|");

  quizzes.slice(-20).reverse().forEach((quiz) => {
    const dateStr = format(new Date(quiz.createdAt), "MMM d");
    const scoreStr = quiz.score !== undefined ? `${quiz.score}%` : "Not taken";
    lines.push(`| ${quiz.title} | ${quiz.topicName || quiz.topicId || "-"} | ${quiz.questions.length} | ${scoreStr} | ${dateStr} |`);
  });

  lines.push("");

  return lines.join("\n");
}

// Create a complete export package
export function createExportPackage(data: ExportData): { filename: string; content: string }[] {
  const files: { filename: string; content: string }[] = [];

  // Export each plan
  data.plans.forEach((plan) => {
    const planSessions = data.sessions.filter((s) => s.planId === plan.id);
    const markdown = generatePlanMarkdown(plan, planSessions);
    const safeTitle = plan.title.replace(/[^a-zA-Z0-9]/g, "_").toLowerCase();
    files.push({
      filename: `plan_${safeTitle}.md`,
      content: markdown,
    });
  });

  // Export analytics
  if (data.stats.length > 0) {
    files.push({
      filename: "analytics.md",
      content: generateStatsMarkdown(data.stats, data.currentStreak, data.longestStreak),
    });
  }

  // Export quizzes
  if (data.quizzes.length > 0) {
    files.push({
      filename: "quizzes.md",
      content: generateQuizzesMarkdown(data.quizzes),
    });
  }

  // Create index file
  const indexLines: string[] = [];
  indexLines.push("# 🎓 DOST Study Export");
  indexLines.push("");
  indexLines.push(`*Exported on ${format(new Date(), "MMMM d, yyyy 'at' h:mm a")}*`);
  indexLines.push("");
  indexLines.push("## 📁 Contents");
  indexLines.push("");

  files.forEach((file) => {
    indexLines.push(`- [${file.filename}](./${file.filename})`);
  });

  indexLines.push("");
  indexLines.push("---");
  indexLines.push("*Generated by DOST AI Study Platform*");

  files.unshift({
    filename: "README.md",
    content: indexLines.join("\n"),
  });

  return files;
}

// Generate CSV export for stats
export function generateStatsCSV(stats: DailyStats[]): string {
  const lines: string[] = [];
  lines.push("Date,Sessions Completed,Minutes Studied,Quizzes Taken,Average Quiz Score");

  stats.forEach((day) => {
    lines.push(`${day.date},${day.sessionsCompleted},${day.minutesStudied},${day.quizzesTaken},${day.averageQuizScore}`);
  });

  return lines.join("\n");
}
