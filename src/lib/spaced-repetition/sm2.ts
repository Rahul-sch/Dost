import { Flashcard, ReviewQuality } from "@/types/flashcard";

/**
 * SM-2 Spaced Repetition Algorithm
 * Based on the SuperMemo 2 algorithm by Piotr Wozniak
 *
 * Quality ratings:
 * 0 - Complete blackout
 * 1 - Incorrect, remembered after seeing answer
 * 2 - Incorrect, easy recall after seeing answer
 * 3 - Correct with difficulty
 * 4 - Correct with hesitation
 * 5 - Perfect response
 */

export interface SM2Result {
  easeFactor: number;
  interval: number;
  repetitions: number;
  nextReviewDate: Date;
}

export function calculateSM2(
  card: Pick<Flashcard, "easeFactor" | "interval" | "repetitions">,
  quality: ReviewQuality
): SM2Result {
  let { easeFactor, interval, repetitions } = card;

  // If quality < 3, restart repetitions (card was forgotten)
  if (quality < 3) {
    repetitions = 0;
    interval = 1;
  } else {
    // Successful recall
    if (repetitions === 0) {
      interval = 1;
    } else if (repetitions === 1) {
      interval = 6;
    } else {
      interval = Math.round(interval * easeFactor);
    }
    repetitions += 1;
  }

  // Update ease factor using SM-2 formula
  // EF' = EF + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))
  easeFactor = easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));

  // Ease factor should not go below 1.3
  if (easeFactor < 1.3) {
    easeFactor = 1.3;
  }

  // Calculate next review date
  const nextReviewDate = new Date();
  nextReviewDate.setDate(nextReviewDate.getDate() + interval);

  return {
    easeFactor: Math.round(easeFactor * 100) / 100, // Round to 2 decimal places
    interval,
    repetitions,
    nextReviewDate,
  };
}

/**
 * Get cards due for review from a deck
 */
export function getDueCards(cards: Flashcard[]): Flashcard[] {
  const now = new Date();
  return cards.filter((card) => new Date(card.nextReviewDate) <= now);
}

/**
 * Sort cards by priority (most overdue first, then by ease factor)
 */
export function sortCardsByPriority(cards: Flashcard[]): Flashcard[] {
  const now = new Date().getTime();

  return [...cards].sort((a, b) => {
    const aOverdue = now - new Date(a.nextReviewDate).getTime();
    const bOverdue = now - new Date(b.nextReviewDate).getTime();

    // Most overdue first
    if (aOverdue !== bOverdue) {
      return bOverdue - aOverdue;
    }

    // Then by lowest ease factor (harder cards first)
    return a.easeFactor - b.easeFactor;
  });
}

/**
 * Get study statistics for a set of cards
 */
export function getCardStats(cards: Flashcard[]) {
  const now = new Date();
  const dueCards = cards.filter((c) => new Date(c.nextReviewDate) <= now);
  const newCards = cards.filter((c) => c.repetitions === 0);
  const learningCards = cards.filter((c) => c.repetitions > 0 && c.interval < 21);
  const matureCards = cards.filter((c) => c.interval >= 21);

  const avgEaseFactor = cards.length > 0
    ? cards.reduce((sum, c) => sum + c.easeFactor, 0) / cards.length
    : 2.5;

  return {
    total: cards.length,
    due: dueCards.length,
    new: newCards.length,
    learning: learningCards.length,
    mature: matureCards.length,
    avgEaseFactor: Math.round(avgEaseFactor * 100) / 100,
  };
}

/**
 * Estimate review time in minutes
 */
export function estimateReviewTime(dueCardCount: number): number {
  // Assume average 15 seconds per card
  return Math.ceil((dueCardCount * 15) / 60);
}
