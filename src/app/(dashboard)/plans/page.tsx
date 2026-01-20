"use client";

import Link from "next/link";
import { format, differenceInDays } from "date-fns";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { usePlanStore } from "@/stores/planStore";

export default function PlansPage() {
  const plans = usePlanStore((state) => state.plans);
  const deletePlan = usePlanStore((state) => state.deletePlan);

  const getProgressPercentage = (plan: typeof plans[0]) => {
    if (plan.totalSessionsPlanned === 0) return 0;
    return Math.round((plan.sessionsCompleted / plan.totalSessionsPlanned) * 100);
  };

  const getDaysUntilExam = (examDate: Date) => {
    const days = differenceInDays(new Date(examDate), new Date());
    if (days < 0) return "Exam passed";
    if (days === 0) return "Today!";
    if (days === 1) return "Tomorrow";
    return `${days} days left`;
  };

  const getStatusColor = (examDate: Date) => {
    const days = differenceInDays(new Date(examDate), new Date());
    if (days < 0) return "text-muted-foreground";
    if (days <= 3) return "text-red-500";
    if (days <= 7) return "text-orange-500";
    return "text-green-500";
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Study Plans</h1>
          <p className="text-muted-foreground">
            Create adaptive study schedules for your exams
          </p>
        </div>
        <Link href="/plans/new">
          <Button>
            <span className="mr-2">+</span>
            New Plan
          </Button>
        </Link>
      </div>

      {plans.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <span className="text-6xl mb-4 block">📅</span>
            <h2 className="text-xl font-semibold mb-2">No study plans yet</h2>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              Create your first study plan to get personalized schedules based
              on your exam dates and confidence levels.
            </p>
            <Link href="/plans/new">
              <Button size="lg">Create Your First Plan</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {plans.map((plan) => (
            <Card key={plan.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">{plan.title}</CardTitle>
                    <CardDescription>
                      {format(new Date(plan.examDate), "MMM d, yyyy")}
                    </CardDescription>
                  </div>
                  <span className={`text-sm font-medium ${getStatusColor(plan.examDate)}`}>
                    {getDaysUntilExam(plan.examDate)}
                  </span>
                </div>
              </CardHeader>
              <CardContent>
                {/* Progress bar */}
                <div className="mb-4">
                  <div className="flex justify-between text-sm mb-1">
                    <span>Progress</span>
                    <span>{getProgressPercentage(plan)}%</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary transition-all"
                      style={{ width: `${getProgressPercentage(plan)}%` }}
                    />
                  </div>
                </div>

                {/* Stats */}
                <div className="flex gap-4 text-sm text-muted-foreground mb-4">
                  <div>
                    <span className="font-medium text-foreground">{plan.topics.length}</span> topics
                  </div>
                  <div>
                    <span className="font-medium text-foreground">{plan.sessionsCompleted}</span>/
                    <span>{plan.totalSessionsPlanned}</span> sessions
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <Link href={`/plans/${plan.id}`} className="flex-1">
                    <Button variant="outline" size="sm" className="w-full">
                      View Plan
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      if (confirm("Delete this plan? This cannot be undone.")) {
                        deletePlan(plan.id);
                      }
                    }}
                  >
                    🗑️
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Features Preview - only show when no plans */}
      {plans.length === 0 && (
        <div className="mt-12">
          <h2 className="text-lg font-semibold mb-4">What Study Plans Do</h2>
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <span>🎯</span> Smart Scheduling
                </CardTitle>
                <CardDescription>
                  Allocates more time to topics you're less confident in
                </CardDescription>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <span>🔄</span> Auto-Reschedule
                </CardTitle>
                <CardDescription>
                  Missed a session? Your plan automatically rebalances
                </CardDescription>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <span>📊</span> Progress Tracking
                </CardTitle>
                <CardDescription>
                  See your completion rate and confidence improvements
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
