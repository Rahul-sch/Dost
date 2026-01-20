"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PomodoroTimer } from "@/components/timer/PomodoroTimer";

interface FocusModeProps {
  isOpen: boolean;
  onClose: () => void;
  topicName?: string;
  durationMinutes?: number;
  onComplete?: () => void;
}

export function FocusMode({
  isOpen,
  onClose,
  topicName,
  durationMinutes = 25,
  onComplete,
}: FocusModeProps) {
  const [motivationalQuote, setMotivationalQuote] = useState("");

  const quotes = [
    "The secret of getting ahead is getting started. — Mark Twain",
    "It does not matter how slowly you go as long as you do not stop. — Confucius",
    "Success is the sum of small efforts, repeated day in and day out. — Robert Collier",
    "The only way to do great work is to love what you do. — Steve Jobs",
    "Education is the most powerful weapon which you can use to change the world. — Nelson Mandela",
    "The beautiful thing about learning is that no one can take it away from you. — B.B. King",
    "An investment in knowledge pays the best interest. — Benjamin Franklin",
    "The more that you read, the more things you will know. — Dr. Seuss",
  ];

  useEffect(() => {
    if (isOpen) {
      setMotivationalQuote(quotes[Math.floor(Math.random() * quotes.length)]);
      // Lock scroll when focus mode is open
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        const confirmExit = window.confirm("Are you sure you want to exit focus mode?");
        if (confirmExit) {
          onClose();
        }
      }
    };

    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
    }

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleComplete = () => {
    if (onComplete) {
      onComplete();
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-background flex flex-col items-center justify-center p-6">
      {/* Close button */}
      <Button
        variant="ghost"
        size="sm"
        className="absolute top-4 right-4 opacity-50 hover:opacity-100"
        onClick={() => {
          const confirmExit = window.confirm("Are you sure you want to exit focus mode?");
          if (confirmExit) {
            onClose();
          }
        }}
      >
        Exit Focus Mode
      </Button>

      {/* Content */}
      <div className="max-w-lg w-full text-center space-y-8">
        {/* Topic */}
        {topicName && (
          <div>
            <p className="text-sm text-muted-foreground mb-1">Currently studying</p>
            <h1 className="text-2xl font-bold">{topicName}</h1>
          </div>
        )}

        {/* Timer */}
        <div className="flex justify-center">
          <PomodoroTimer
            sessionDurationMinutes={durationMinutes}
            topicName={topicName}
            onComplete={handleComplete}
          />
        </div>

        {/* Motivational Quote */}
        <Card className="bg-muted/50">
          <CardContent className="py-4">
            <p className="text-sm italic text-muted-foreground">
              "{motivationalQuote}"
            </p>
          </CardContent>
        </Card>

        {/* Tips */}
        <div className="text-sm text-muted-foreground space-y-2">
          <p>💡 Tips for staying focused:</p>
          <ul className="text-left space-y-1 pl-6">
            <li>• Put your phone on silent or in another room</li>
            <li>• Close unnecessary browser tabs</li>
            <li>• Take notes as you learn</li>
            <li>• Stay hydrated with water nearby</li>
          </ul>
        </div>
      </div>

      {/* Background decoration */}
      <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
      </div>
    </div>
  );
}
