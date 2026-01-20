"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";

interface PomodoroTimerProps {
  sessionDurationMinutes?: number;
  onComplete?: () => void;
  topicName?: string;
}

type TimerState = "idle" | "studying" | "break" | "paused";

const STUDY_DURATION = 25 * 60; // 25 minutes in seconds
const SHORT_BREAK = 5 * 60; // 5 minutes
const LONG_BREAK = 15 * 60; // 15 minutes

export function PomodoroTimer({
  sessionDurationMinutes,
  onComplete,
  topicName,
}: PomodoroTimerProps) {
  const [state, setState] = useState<TimerState>("idle");
  const [timeRemaining, setTimeRemaining] = useState(STUDY_DURATION);
  const [pomodorosCompleted, setPomodorosCompleted] = useState(0);
  const [totalStudyTime, setTotalStudyTime] = useState(0);

  // Calculate duration based on session or default
  const studyDuration = sessionDurationMinutes
    ? sessionDurationMinutes * 60
    : STUDY_DURATION;

  // Format time as MM:SS
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Timer logic
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    if (state === "studying" || state === "break") {
      interval = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            // Timer complete
            if (state === "studying") {
              setPomodorosCompleted((p) => p + 1);
              setTotalStudyTime((t) => t + studyDuration);

              // Play notification sound (if supported)
              if (typeof window !== "undefined" && "Notification" in window) {
                if (Notification.permission === "granted") {
                  new Notification("Study session complete! 🎉", {
                    body: "Time for a break.",
                  });
                }
              }

              // Determine break length
              const newPomodoros = pomodorosCompleted + 1;
              const breakDuration = newPomodoros % 4 === 0 ? LONG_BREAK : SHORT_BREAK;

              setState("break");
              return breakDuration;
            } else {
              // Break complete
              if (typeof window !== "undefined" && "Notification" in window) {
                if (Notification.permission === "granted") {
                  new Notification("Break over! 📚", {
                    body: "Ready to study again?",
                  });
                }
              }

              setState("idle");
              return studyDuration;
            }
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [state, studyDuration, pomodorosCompleted]);

  const startStudying = useCallback(() => {
    setTimeRemaining(studyDuration);
    setState("studying");

    // Request notification permission
    if (typeof window !== "undefined" && "Notification" in window) {
      Notification.requestPermission();
    }
  }, [studyDuration]);

  const pause = () => {
    setState("paused");
  };

  const resume = () => {
    setState("studying");
  };

  const reset = () => {
    setState("idle");
    setTimeRemaining(studyDuration);
  };

  const skipBreak = () => {
    setState("idle");
    setTimeRemaining(studyDuration);
  };

  const finishSession = () => {
    if (onComplete) {
      onComplete();
    }
    reset();
    setPomodorosCompleted(0);
    setTotalStudyTime(0);
  };

  // Toggle function for keyboard shortcut
  const toggleTimer = useCallback(() => {
    if (state === "idle") {
      startStudying();
    } else if (state === "studying") {
      pause();
    } else if (state === "paused") {
      resume();
    } else if (state === "break") {
      skipBreak();
    }
  }, [state, startStudying]);

  // Keyboard shortcuts for timer
  useKeyboardShortcuts([
    {
      key: " ",
      description: "Start/Pause timer",
      action: toggleTimer,
    },
  ]);

  // Calculate progress percentage
  const maxTime = state === "break"
    ? (pomodorosCompleted % 4 === 0 ? LONG_BREAK : SHORT_BREAK)
    : studyDuration;
  const progress = ((maxTime - timeRemaining) / maxTime) * 100;

  // Get status message
  const getStatusMessage = () => {
    switch (state) {
      case "idle":
        return "Ready to study?";
      case "studying":
        return topicName ? `Studying: ${topicName}` : "Focus time! 🎯";
      case "break":
        return pomodorosCompleted % 4 === 0 ? "Long break! ☕" : "Quick break! 🧘";
      case "paused":
        return "Paused";
    }
  };

  return (
    <Card className="w-full max-w-sm">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center justify-between">
          <span>Pomodoro Timer</span>
          {pomodorosCompleted > 0 && (
            <span className="text-sm font-normal text-muted-foreground">
              {pomodorosCompleted} 🍅
            </span>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Timer Display */}
        <div className="text-center mb-4">
          <div
            className={`text-5xl font-mono font-bold mb-2 ${
              state === "studying"
                ? "text-red-500"
                : state === "break"
                ? "text-green-500"
                : "text-gray-700"
            }`}
          >
            {formatTime(timeRemaining)}
          </div>
          <p className="text-sm text-muted-foreground">{getStatusMessage()}</p>
        </div>

        {/* Progress Bar */}
        {(state === "studying" || state === "break") && (
          <div className="h-2 bg-muted rounded-full overflow-hidden mb-4">
            <div
              className={`h-full transition-all ${
                state === "studying" ? "bg-red-500" : "bg-green-500"
              }`}
              style={{ width: `${progress}%` }}
            />
          </div>
        )}

        {/* Controls */}
        <div className="flex gap-2 justify-center">
          {state === "idle" && (
            <Button onClick={startStudying} className="flex-1">
              Start Studying
            </Button>
          )}

          {state === "studying" && (
            <>
              <Button variant="outline" onClick={pause}>
                Pause
              </Button>
              <Button variant="ghost" onClick={reset}>
                Reset
              </Button>
            </>
          )}

          {state === "paused" && (
            <>
              <Button onClick={resume}>Resume</Button>
              <Button variant="ghost" onClick={reset}>
                Reset
              </Button>
            </>
          )}

          {state === "break" && (
            <Button variant="outline" onClick={skipBreak}>
              Skip Break
            </Button>
          )}
        </div>

        {/* Session Stats */}
        {totalStudyTime > 0 && (
          <div className="mt-4 pt-4 border-t text-center text-sm text-muted-foreground">
            Total study time: {Math.floor(totalStudyTime / 60)} minutes
          </div>
        )}

        {/* Complete Session Button */}
        {pomodorosCompleted > 0 && onComplete && (
          <Button
            variant="ghost"
            className="w-full mt-2 text-green-600"
            onClick={finishSession}
          >
            ✓ Mark Session Complete
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
