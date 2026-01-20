export interface Flashcard {
  id: string;
  front: string;
  back: string;
  deckId: string;
  tags?: string[];
  createdAt: Date;
  // Spaced repetition fields
  easeFactor: number; // SM-2 algorithm ease factor (default 2.5)
  interval: number; // Days until next review
  repetitions: number; // Number of successful reviews
  nextReviewDate: Date;
  lastReviewDate?: Date;
}

export interface FlashcardDeck {
  id: string;
  name: string;
  description?: string;
  materialId?: string;
  topicId?: string;
  cardCount: number;
  createdAt: Date;
  lastStudied?: Date;
}

export interface FlashcardReview {
  id: string;
  cardId: string;
  deckId: string;
  quality: ReviewQuality; // 0-5 rating
  reviewedAt: Date;
  timeSpent: number; // milliseconds
}

// SM-2 quality ratings
export type ReviewQuality = 0 | 1 | 2 | 3 | 4 | 5;
// 0 - Complete blackout
// 1 - Incorrect, but remembered after seeing answer
// 2 - Incorrect, but easy to recall after seeing answer
// 3 - Correct with difficulty
// 4 - Correct with some hesitation
// 5 - Perfect response

export interface ReviewSession {
  deckId: string;
  cardsReviewed: number;
  correctCount: number;
  startedAt: Date;
  completedAt?: Date;
}
