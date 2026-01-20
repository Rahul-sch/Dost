"use client";

import { format, subDays, eachDayOfInterval, startOfWeek, endOfWeek } from "date-fns";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useStatsStore } from "@/stores/statsStore";
import { usePlanStore } from "@/stores/planStore";
import { useQuizStore } from "@/stores/quizStore";

export default function AnalyticsPage() {
  const { currentStreak, longestStreak, getTodayStats, getWeekStats, getMonthStats } = useStatsStore();
  const plans = usePlanStore((state) => state.plans);
  const quizzes = useQuizStore((state) => state.quizzes);

  const todayStats = getTodayStats();
  const weekStats = getWeekStats();
  const monthStats = getMonthStats();

  // Calculate totals
  const totalMinutesThisWeek = weekStats.reduce((sum, s) => sum + s.minutesStudied, 0);
  const totalSessionsThisWeek = weekStats.reduce((sum, s) => sum + s.sessionsCompleted, 0);
  const totalQuizzesThisWeek = weekStats.reduce((sum, s) => sum + s.quizzesTaken, 0);

  const totalMinutesThisMonth = monthStats.reduce((sum, s) => sum + s.minutesStudied, 0);

  // Calculate average quiz score
  const quizzesWithScores = quizzes.filter((q) => q.score !== undefined);
  const averageQuizScore = quizzesWithScores.length > 0
    ? Math.round(quizzesWithScores.reduce((sum, q) => sum + (q.score || 0), 0) / quizzesWithScores.length)
    : 0;

  // Generate activity heatmap data for last 4 weeks
  const today = new Date();
  const fourWeeksAgo = subDays(today, 27);
  const heatmapDays = eachDayOfInterval({ start: fourWeeksAgo, end: today });

  const getActivityLevel = (dateKey: string) => {
    const dayStats = monthStats.find((s) => s.date === dateKey);
    if (!dayStats) return 0;
    const total = dayStats.sessionsCompleted + dayStats.quizzesTaken;
    if (total >= 5) return 4;
    if (total >= 3) return 3;
    if (total >= 2) return 2;
    if (total >= 1) return 1;
    return 0;
  };

  const activityColors = [
    "bg-gray-100",
    "bg-green-200",
    "bg-green-300",
    "bg-green-400",
    "bg-green-500",
  ];

  // Calculate topic progress
  const allTopics = plans.flatMap((p) => p.topics);
  const averageConfidence = allTopics.length > 0
    ? Math.round((allTopics.reduce((sum, t) => sum + t.confidenceLevel, 0) / allTopics.length) * 10) / 10
    : 0;

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Analytics</h1>
        <p className="text-muted-foreground">
          Track your study progress and streaks
        </p>
      </div>

      {/* Streak and Quick Stats */}
      <div className="grid gap-4 md:grid-cols-4 mb-6">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <span className="text-4xl">🔥</span>
              <div>
                <div className="text-3xl font-bold">{currentStreak}</div>
                <div className="text-sm text-muted-foreground">Day Streak</div>
              </div>
            </div>
            {longestStreak > currentStreak && (
              <p className="text-xs text-muted-foreground mt-2">
                Best: {longestStreak} days
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <span className="text-4xl">⏱️</span>
              <div>
                <div className="text-3xl font-bold">
                  {Math.round(totalMinutesThisWeek / 60 * 10) / 10}h
                </div>
                <div className="text-sm text-muted-foreground">This Week</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <span className="text-4xl">📊</span>
              <div>
                <div className="text-3xl font-bold">{averageQuizScore}%</div>
                <div className="text-sm text-muted-foreground">Avg Quiz Score</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <span className="text-4xl">🎯</span>
              <div>
                <div className="text-3xl font-bold">{averageConfidence}</div>
                <div className="text-sm text-muted-foreground">Avg Confidence</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Activity Heatmap */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-lg">Activity</CardTitle>
          <CardDescription>Your study activity over the last 4 weeks</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-1">
            {heatmapDays.map((day) => {
              const dateKey = format(day, "yyyy-MM-dd");
              const level = getActivityLevel(dateKey);
              const isToday = dateKey === format(today, "yyyy-MM-dd");

              return (
                <div
                  key={dateKey}
                  className={`w-6 h-6 rounded ${activityColors[level]} ${
                    isToday ? "ring-2 ring-primary" : ""
                  }`}
                  title={`${format(day, "MMM d")}: ${level === 0 ? "No activity" : `${level} activities`}`}
                />
              );
            })}
          </div>
          <div className="flex items-center gap-2 mt-4 text-xs text-muted-foreground">
            <span>Less</span>
            {activityColors.map((color, i) => (
              <div key={i} className={`w-4 h-4 rounded ${color}`} />
            ))}
            <span>More</span>
          </div>
        </CardContent>
      </Card>

      {/* Detailed Stats */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Today's Stats */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Today</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Sessions Completed</span>
                <span className="font-medium">{todayStats.sessionsCompleted}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Minutes Studied</span>
                <span className="font-medium">{todayStats.minutesStudied}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Quizzes Taken</span>
                <span className="font-medium">{todayStats.quizzesTaken}</span>
              </div>
              {todayStats.quizzesTaken > 0 && (
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Avg Quiz Score</span>
                  <span className="font-medium">{todayStats.averageQuizScore}%</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* This Week */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">This Week</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Total Sessions</span>
                <span className="font-medium">{totalSessionsThisWeek}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Total Study Time</span>
                <span className="font-medium">
                  {Math.floor(totalMinutesThisWeek / 60)}h {totalMinutesThisWeek % 60}m
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Quizzes Completed</span>
                <span className="font-medium">{totalQuizzesThisWeek}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Days Active</span>
                <span className="font-medium">{weekStats.length}/7</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Topic Progress */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">Topic Confidence</CardTitle>
            <CardDescription>
              Your confidence levels across all study topics
            </CardDescription>
          </CardHeader>
          <CardContent>
            {allTopics.length === 0 ? (
              <p className="text-muted-foreground text-sm">
                Create a study plan to start tracking topic confidence.
              </p>
            ) : (
              <div className="space-y-3">
                {allTopics.slice(0, 10).map((topic) => (
                  <div key={topic.id}>
                    <div className="flex justify-between text-sm mb-1">
                      <span>{topic.name}</span>
                      <span className="text-muted-foreground">
                        {topic.confidenceLevel}/5
                      </span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all ${
                          topic.confidenceLevel >= 4
                            ? "bg-green-500"
                            : topic.confidenceLevel >= 2.5
                            ? "bg-yellow-500"
                            : "bg-red-500"
                        }`}
                        style={{ width: `${(topic.confidenceLevel / 5) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
                {allTopics.length > 10 && (
                  <p className="text-xs text-muted-foreground">
                    And {allTopics.length - 10} more topics...
                  </p>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Monthly Summary */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="text-lg">Monthly Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold">
                {Math.round(totalMinutesThisMonth / 60)}h
              </div>
              <div className="text-sm text-muted-foreground">Total Study Time</div>
            </div>
            <div>
              <div className="text-2xl font-bold">
                {monthStats.reduce((sum, s) => sum + s.sessionsCompleted, 0)}
              </div>
              <div className="text-sm text-muted-foreground">Sessions Completed</div>
            </div>
            <div>
              <div className="text-2xl font-bold">
                {monthStats.reduce((sum, s) => sum + s.quizzesTaken, 0)}
              </div>
              <div className="text-sm text-muted-foreground">Quizzes Taken</div>
            </div>
            <div>
              <div className="text-2xl font-bold">{monthStats.length}</div>
              <div className="text-sm text-muted-foreground">Days Active</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
