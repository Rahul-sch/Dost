"use client";

import Link from "next/link";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { usePlanStore } from "@/stores/planStore";
import { useStatsStore } from "@/stores/statsStore";
import { useFlashcardStore } from "@/stores/flashcardStore";
import { GoalProgress } from "@/components/goals/GoalProgress";

export default function DashboardPage() {
  const plans = usePlanStore((state) => state.plans);
  const todaySessions = usePlanStore((state) => state.getTodaysSessions());
  const completeSession = usePlanStore((state) => state.completeSession);
  const skipSession = usePlanStore((state) => state.skipSession);

  const currentStreak = useStatsStore((state) => state.currentStreak);
  const totalDueCards = useFlashcardStore((state) => state.getTotalDueCards());

  const totalSessionsToday = todaySessions.length;
  const totalMinutesToday = todaySessions.reduce((sum, s) => sum + s.durationMinutes, 0);

  return (
    <div className="p-6">
      {/* Greeting */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Welcome back! 👋</h1>
        <p className="text-muted-foreground">
          {format(new Date(), "EEEE, MMMM d, yyyy")}
        </p>
      </div>

      {/* Today's Overview */}
      {todaySessions.length > 0 ? (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <span>📅</span> Today's Study Sessions
            </CardTitle>
            <CardDescription>
              {totalSessionsToday} session{totalSessionsToday !== 1 ? "s" : ""} • {Math.round(totalMinutesToday / 60 * 10) / 10}h total
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {todaySessions.map((session) => (
                <div
                  key={session.id}
                  className="flex items-center justify-between p-4 bg-blue-50 border border-blue-200 rounded-lg"
                >
                  <div>
                    <div className="font-medium">{session.topicName}</div>
                    <div className="text-sm text-muted-foreground">
                      {session.durationMinutes} minutes
                      {session.type === "review" && (
                        <span className="ml-2 text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded">
                          Review
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => skipSession(session.id)}
                    >
                      Skip
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => completeSession(session.id)}
                    >
                      Complete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ) : plans.length > 0 ? (
        <Card className="mb-6">
          <CardContent className="pt-6 text-center">
            <span className="text-4xl mb-2 block">✅</span>
            <h2 className="text-lg font-semibold">No sessions scheduled for today</h2>
            <p className="text-muted-foreground">
              Great job staying on track! Enjoy your break.
            </p>
          </CardContent>
        </Card>
      ) : null}

      {/* Goals and Stats Row */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mb-6">
        <GoalProgress />

        {/* Streak Card */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <span>🔥</span> Study Streak
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-4">
              <div className="text-4xl font-bold text-orange-500 mb-1">
                {currentStreak}
              </div>
              <div className="text-sm text-muted-foreground">
                day{currentStreak !== 1 ? "s" : ""} in a row
              </div>
            </div>
            {currentStreak >= 7 && (
              <p className="text-xs text-center text-green-600">
                🎉 Amazing! Keep it going!
              </p>
            )}
          </CardContent>
        </Card>

        {/* Flashcards Due */}
        {totalDueCards > 0 && (
          <Link href="/flashcards">
            <Card className="cursor-pointer hover:shadow-md transition-shadow h-full border-orange-200 bg-orange-50">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <span>📇</span> Flashcards Due
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-4">
                  <div className="text-4xl font-bold text-orange-600 mb-1">
                    {totalDueCards}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    card{totalDueCards !== 1 ? "s" : ""} to review
                  </div>
                </div>
                <Button className="w-full" size="sm">
                  Start Review
                </Button>
              </CardContent>
            </Card>
          </Link>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mb-8">
        <Link href="/chat">
          <Card className="cursor-pointer hover:shadow-md transition-shadow h-full">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <span>💬</span> Start Studying
              </CardTitle>
              <CardDescription>
                Chat with DOST using the Socratic method
              </CardDescription>
            </CardHeader>
          </Card>
        </Link>

        <Link href="/plans/new">
          <Card className="cursor-pointer hover:shadow-md transition-shadow h-full">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <span>📝</span> New Study Plan
              </CardTitle>
              <CardDescription>
                Create a schedule for your upcoming exam
              </CardDescription>
            </CardHeader>
          </Card>
        </Link>

        <Link href="/materials">
          <Card className="cursor-pointer hover:shadow-md transition-shadow h-full">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <span>📚</span> Upload Materials
              </CardTitle>
              <CardDescription>
                Add PDFs or Notion notes to study from
              </CardDescription>
            </CardHeader>
          </Card>
        </Link>
      </div>

      {/* Active Plans */}
      {plans.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Your Study Plans</h2>
            <Link href="/plans">
              <Button variant="ghost" size="sm">View All →</Button>
            </Link>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {plans.slice(0, 3).map((plan) => {
              const progress = plan.totalSessionsPlanned > 0
                ? Math.round((plan.sessionsCompleted / plan.totalSessionsPlanned) * 100)
                : 0;

              return (
                <Link key={plan.id} href={`/plans/${plan.id}`}>
                  <Card className="cursor-pointer hover:shadow-md transition-shadow">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base">{plan.title}</CardTitle>
                      <CardDescription>
                        {format(new Date(plan.examDate), "MMM d, yyyy")}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Progress</span>
                        <span>{progress}%</span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary transition-all"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* Empty State */}
      {plans.length === 0 && (
        <Card className="text-center py-12">
          <CardContent>
            <span className="text-6xl mb-4 block">🎓</span>
            <h2 className="text-xl font-semibold mb-2">Welcome to DOST!</h2>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              Your AI study companion that helps you learn through the Socratic method.
              Start by creating a study plan or chatting with DOST.
            </p>
            <div className="flex gap-4 justify-center">
              <Link href="/chat">
                <Button>Start Chatting</Button>
              </Link>
              <Link href="/plans/new">
                <Button variant="outline">Create Study Plan</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
