"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PomodoroTimer } from "@/components/timer/PomodoroTimer";
import { FocusMode } from "@/components/focus/FocusMode";
import { usePlanStore } from "@/stores/planStore";

export default function TimerPage() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session");

  const todaySessions = usePlanStore((state) => state.getTodaysSessions());
  const completeSession = usePlanStore((state) => state.completeSession);

  const [selectedSession, setSelectedSession] = useState<string | null>(sessionId);
  const [showFocusMode, setShowFocusMode] = useState(false);

  const currentSession = selectedSession
    ? todaySessions.find((s) => s.id === selectedSession) ||
      usePlanStore.getState().sessions.find((s) => s.id === selectedSession)
    : null;

  const handleComplete = () => {
    if (selectedSession) {
      completeSession(selectedSession);
      setSelectedSession(null);
    }
    setShowFocusMode(false);
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Study Timer</h1>
          <p className="text-muted-foreground">
            Use the Pomodoro technique to stay focused
          </p>
        </div>
        <Button onClick={() => setShowFocusMode(true)} className="gap-2">
          <span>🎯</span> Enter Focus Mode
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Timer */}
        <div>
          <PomodoroTimer
            sessionDurationMinutes={currentSession?.durationMinutes}
            topicName={currentSession?.topicName}
            onComplete={currentSession ? handleComplete : undefined}
          />
        </div>

        {/* Today's Sessions */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Today's Sessions</CardTitle>
              <CardDescription>
                Select a session to track your time
              </CardDescription>
            </CardHeader>
            <CardContent>
              {todaySessions.length === 0 ? (
                <p className="text-muted-foreground text-sm">
                  No sessions scheduled for today. You can still use the timer for free study!
                </p>
              ) : (
                <div className="space-y-2">
                  {todaySessions.map((session) => (
                    <Button
                      key={session.id}
                      variant={selectedSession === session.id ? "default" : "outline"}
                      className="w-full justify-start"
                      onClick={() => setSelectedSession(session.id)}
                    >
                      <span className="flex-1 text-left">
                        {session.topicName}
                      </span>
                      <span className="text-xs opacity-70">
                        {session.durationMinutes}m
                      </span>
                    </Button>
                  ))}
                </div>
              )}

              {selectedSession && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="mt-4 w-full"
                  onClick={() => setSelectedSession(null)}
                >
                  Clear Selection (Free Study)
                </Button>
              )}
            </CardContent>
          </Card>

          {/* Pomodoro Info */}
          <Card className="mt-4">
            <CardHeader>
              <CardTitle className="text-base">How Pomodoro Works</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground space-y-2">
              <p>
                <span className="font-medium text-foreground">1.</span> Study for 25 minutes (or session length)
              </p>
              <p>
                <span className="font-medium text-foreground">2.</span> Take a 5-minute break
              </p>
              <p>
                <span className="font-medium text-foreground">3.</span> After 4 pomodoros, take a 15-minute break
              </p>
              <p className="pt-2 border-t">
                🍅 Each completed pomodoro builds your streak!
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Focus Mode Overlay */}
      <FocusMode
        isOpen={showFocusMode}
        onClose={() => setShowFocusMode(false)}
        topicName={currentSession?.topicName}
        durationMinutes={currentSession?.durationMinutes || 25}
        onComplete={handleComplete}
      />
    </div>
  );
}
