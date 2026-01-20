"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Flashcard, ReviewQuality } from "@/types/flashcard";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";

interface FlashcardViewProps {
  card: Flashcard;
  isFlipped: boolean;
  onFlip: () => void;
  onRate: (quality: ReviewQuality) => void;
  onSkip: () => void;
  showProgress?: { current: number; total: number };
}

const ratingButtons: { quality: ReviewQuality; label: string; color: string; shortcut: string }[] = [
  { quality: 0, label: "Forgot", color: "bg-red-500 hover:bg-red-600", shortcut: "1" },
  { quality: 3, label: "Hard", color: "bg-orange-500 hover:bg-orange-600", shortcut: "2" },
  { quality: 4, label: "Good", color: "bg-blue-500 hover:bg-blue-600", shortcut: "3" },
  { quality: 5, label: "Easy", color: "bg-green-500 hover:bg-green-600", shortcut: "4" },
];

export function FlashcardView({
  card,
  isFlipped,
  onFlip,
  onRate,
  onSkip,
  showProgress,
}: FlashcardViewProps) {
  // Keyboard shortcuts
  useKeyboardShortcuts([
    { key: " ", description: "Flip card", action: () => !isFlipped && onFlip() },
    { key: "Enter", description: "Flip card", action: () => !isFlipped && onFlip() },
    { key: "1", description: "Rate: Forgot", action: () => isFlipped && onRate(0) },
    { key: "2", description: "Rate: Hard", action: () => isFlipped && onRate(3) },
    { key: "3", description: "Rate: Good", action: () => isFlipped && onRate(4) },
    { key: "4", description: "Rate: Easy", action: () => isFlipped && onRate(5) },
    { key: "s", description: "Skip card", action: onSkip },
  ]);

  return (
    <div className="w-full max-w-xl mx-auto">
      {/* Progress indicator */}
      {showProgress && (
        <div className="mb-4 text-center text-sm text-muted-foreground">
          Card {showProgress.current + 1} of {showProgress.total}
        </div>
      )}

      {/* Flashcard */}
      <div
        className="relative perspective-1000 cursor-pointer mb-6"
        onClick={() => !isFlipped && onFlip()}
        style={{ minHeight: "280px" }}
      >
        <Card
          className={`w-full p-8 flex items-center justify-center text-center transition-all duration-300 ${
            isFlipped ? "bg-primary/5" : "bg-card hover:shadow-lg"
          }`}
          style={{ minHeight: "280px" }}
        >
          <div className="space-y-4">
            {!isFlipped ? (
              <>
                <p className="text-xs text-muted-foreground uppercase tracking-wide">
                  Question
                </p>
                <p className="text-xl font-medium">{card.front}</p>
                <p className="text-sm text-muted-foreground mt-4">
                  Tap or press Space to reveal answer
                </p>
              </>
            ) : (
              <>
                <p className="text-xs text-muted-foreground uppercase tracking-wide">
                  Answer
                </p>
                <p className="text-xl">{card.back}</p>
              </>
            )}
          </div>
        </Card>
      </div>

      {/* Rating buttons - only show when flipped */}
      {isFlipped ? (
        <div className="space-y-4">
          <p className="text-center text-sm text-muted-foreground">
            How well did you remember?
          </p>
          <div className="grid grid-cols-4 gap-2">
            {ratingButtons.map(({ quality, label, color, shortcut }) => (
              <Button
                key={quality}
                className={`${color} text-white relative`}
                onClick={() => onRate(quality)}
              >
                {label}
                <span className="absolute bottom-1 right-1 text-[10px] opacity-70">
                  {shortcut}
                </span>
              </Button>
            ))}
          </div>
          <div className="flex justify-center">
            <Button variant="ghost" size="sm" onClick={onSkip}>
              Skip (S)
            </Button>
          </div>
        </div>
      ) : (
        <div className="text-center">
          <Button onClick={onFlip} size="lg">
            Show Answer
          </Button>
        </div>
      )}

      {/* Card info */}
      <div className="mt-6 text-center text-xs text-muted-foreground">
        {card.repetitions === 0 ? (
          <span>New card</span>
        ) : (
          <span>
            Reviewed {card.repetitions} time{card.repetitions !== 1 ? "s" : ""} •
            Interval: {card.interval} day{card.interval !== 1 ? "s" : ""}
          </span>
        )}
      </div>
    </div>
  );
}
