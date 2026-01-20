"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { format, differenceInDays, isToday, isTomorrow, isPast } from "date-fns";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { usePlanStore } from "@/stores/planStore";
import { StudySession } from "@/types/plan";

export default function PlanDetailPage() {
  const params = useParams();
  const router = useRouter();
  const planId = params.planId as string;

  const plan = usePlanStore((state) => state.getPlan(planId));
  const sessions = usePlanStore((state) => state.getSessionsForPlan(planId));
  const completeSession = usePlanStore((state) => state.completeSession);
  const skipSession = usePlanStore((state) => state.skipSession);
  const rescheduleAll = usePlanStore((state) => state.rescheduleAll);
  const deletePlan = usePlanStore((state) => state.deletePlan);

  const [rescheduleMessage, setRescheduleMessage] = useState<string | null>(null);

  if (!plan) {
    return (
      <div className="p-6 text-center">
        <h1 className="text-2xl font-bold mb-4">Plan not found</h1>
        <Link href="/plans">
          <Button>Back to Plans</Button>
        </Link>
      </div>
    );
  }

  const daysUntilExam = differenceInDays(new Date(plan.examDate), new Date());
  const progressPercent = plan.totalSessionsPlanned > 0
    ? Math.round((plan.sessionsCompleted / plan.totalSessionsPlanned) * 100)
    : 0;

  // Group sessions by date
  const sessionsByDate = sessions.reduce((acc, session) => {
    const dateKey = format(new Date(session.scheduledDate), "yyyy-MM-dd");
    if (!acc[dateKey]) acc[dateKey] = [];
    acc[dateKey].push(session);
    return acc;
  }, {} as Record<string, StudySession[]>);

  const sortedDates = Object.keys(sessionsByDate).sort();

  const getDateLabel = (dateStr: string) => {
    const date = new Date(dateStr);
    if (isToday(date)) return "Today";
    if (isTomorrow(date)) return "Tomorrow";
    return format(date, "EEEE, MMM d");
  };

  const getSessionStatusColor = (session: StudySession) => {
    if (session.status === "completed") return "bg-green-100 border-green-300";
    if (session.status === "skipped") return "bg-gray-100 border-gray-300";
    if (isPast(new Date(session.scheduledDate)) && !isToday(new Date(session.scheduledDate))) {
      return "bg-red-50 border-red-300";
    }
    if (isToday(new Date(session.scheduledDate))) return "bg-blue-50 border-blue-300";
    return "bg-white border-gray-200";
  };

  const handleReschedule = () => {
    const result = rescheduleAll(planId);
    setRescheduleMessage(result.message);
    setTimeout(() => setRescheduleMessage(null), 5000);
  };

  const handleDelete = () => {
    if (confirm("Are you sure you want to delete this plan? This cannot be undone.")) {
      deletePlan(planId);
      router.push("/plans");
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
          <Link href="/plans" className="hover:underline">Plans</Link>
          <span>/</span>
          <span>{plan.title}</span>
        </div>
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold">{plan.title}</h1>
            <p className="text-muted-foreground">
              Exam: {format(new Date(plan.examDate), "MMMM d, yyyy")}
              {daysUntilExam >= 0 && (
                <span className={daysUntilExam <= 3 ? "text-red-500 ml-2" : "text-green-500 ml-2"}>
                  ({daysUntilExam === 0 ? "Today!" : `${daysUntilExam} days left`})
                </span>
              )}
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleReschedule}>
              🔄 Reschedule Missed
            </Button>
            <Button variant="ghost" onClick={handleDelete}>
              🗑️
            </Button>
          </div>
        </div>
      </div>

      {/* Reschedule Message */}
      {rescheduleMessage && (
        <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          {rescheduleMessage}
        </div>
      )}

      {/* Progress Overview */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <div className="text-center">
              <div className="text-3xl font-bold">{progressPercent}%</div>
              <div className="text-sm text-muted-foreground">Complete</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold">{plan.sessionsCompleted}</div>
              <div className="text-sm text-muted-foreground">Sessions Done</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold">{plan.totalSessionsPlanned - plan.sessionsCompleted}</div>
              <div className="text-sm text-muted-foreground">Remaining</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold">{plan.topics.length}</div>
              <div className="text-sm text-muted-foreground">Topics</div>
            </div>
          </div>
          <div className="h-3 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-primary transition-all"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </CardContent>
      </Card>

      {/* Topics Overview */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-lg">Topics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {plan.topics.map((topic) => (
              <div key={topic.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                <div>
                  <div className="font-medium">{topic.name}</div>
                  <div className="text-sm text-muted-foreground">
                    Confidence: {topic.confidenceLevel}/5 • {topic.estimatedHours}h estimated
                  </div>
                </div>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((level) => (
                    <div
                      key={level}
                      className={`w-2 h-6 rounded ${
                        level <= topic.confidenceLevel ? "bg-primary" : "bg-muted"
                      }`}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Schedule */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Schedule</CardTitle>
          <CardDescription>
            Your study sessions organized by date
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {sortedDates.map((dateStr) => {
              const dateSessions = sessionsByDate[dateStr];
              const isPastDate = isPast(new Date(dateStr)) && !isToday(new Date(dateStr));

              return (
                <div key={dateStr}>
                  <h3 className={`font-medium mb-3 ${isPastDate ? "text-muted-foreground" : ""}`}>
                    {getDateLabel(dateStr)}
                    {isToday(new Date(dateStr)) && (
                      <span className="ml-2 text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                        Today
                      </span>
                    )}
                  </h3>
                  <div className="space-y-2">
                    {dateSessions.map((session) => (
                      <div
                        key={session.id}
                        className={`flex items-center justify-between p-3 border rounded-lg ${getSessionStatusColor(session)}`}
                      >
                        <div>
                          <div className="font-medium">
                            {session.topicName}
                            {session.type === "review" && (
                              <span className="ml-2 text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded">
                                Review
                              </span>
                            )}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {session.durationMinutes} minutes
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {session.status === "completed" && (
                            <span className="text-green-600">✓ Done</span>
                          )}
                          {session.status === "skipped" && (
                            <span className="text-gray-500">Skipped</span>
                          )}
                          {session.status === "scheduled" && (
                            <>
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
                            </>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
