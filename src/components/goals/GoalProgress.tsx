"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useGoalStore } from "@/stores/goalStore";
import { useStatsStore } from "@/stores/statsStore";

export function GoalProgress() {
  const { dailyMinutesGoal, weeklySessionsGoal, getDailyProgress, getWeeklyProgress } = useGoalStore();
  const getTodayStats = useStatsStore((state) => state.getTodayStats);
  const getWeekStats = useStatsStore((state) => state.getWeekStats);

  const todayStats = getTodayStats();
  const weekStats = getWeekStats();

  const dailyProgress = getDailyProgress(todayStats.minutesStudied);
  const weeklySessionsTotal = weekStats.reduce((sum, s) => sum + s.sessionsCompleted, 0);
  const weeklyProgress = getWeeklyProgress(weeklySessionsTotal);

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center gap-2">
          <span>🎯</span> Today's Goals
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Daily Study Time Goal */}
        <div>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-muted-foreground">Study Time</span>
            <span className="font-medium">
              {todayStats.minutesStudied}m / {dailyMinutesGoal}m
            </span>
          </div>
          <div className="h-3 bg-muted rounded-full overflow-hidden">
            <div
              className={`h-full transition-all ${
                dailyProgress.percentage >= 100 ? "bg-green-500" : "bg-primary"
              }`}
              style={{ width: `${dailyProgress.percentage}%` }}
            />
          </div>
          {dailyProgress.percentage >= 100 && (
            <p className="text-xs text-green-600 mt-1">✓ Daily goal reached!</p>
          )}
        </div>

        {/* Weekly Sessions Goal */}
        <div>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-muted-foreground">Weekly Sessions</span>
            <span className="font-medium">
              {weeklySessionsTotal} / {weeklySessionsGoal}
            </span>
          </div>
          <div className="h-3 bg-muted rounded-full overflow-hidden">
            <div
              className={`h-full transition-all ${
                weeklyProgress.percentage >= 100 ? "bg-green-500" : "bg-blue-500"
              }`}
              style={{ width: `${weeklyProgress.percentage}%` }}
            />
          </div>
          {weeklyProgress.percentage >= 100 && (
            <p className="text-xs text-green-600 mt-1">✓ Weekly goal reached!</p>
          )}
        </div>

        {/* Quick stats */}
        <div className="grid grid-cols-2 gap-2 pt-2 border-t">
          <div className="text-center">
            <div className="text-xl font-bold">{todayStats.sessionsCompleted}</div>
            <div className="text-xs text-muted-foreground">Sessions today</div>
          </div>
          <div className="text-center">
            <div className="text-xl font-bold">{todayStats.quizzesTaken}</div>
            <div className="text-xs text-muted-foreground">Quizzes today</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
