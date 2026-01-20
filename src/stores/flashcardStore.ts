import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Flashcard, FlashcardDeck, FlashcardReview, ReviewQuality } from "@/types/flashcard";
import { calculateSM2, getDueCards, sortCardsByPriority, getCardStats } from "@/lib/spaced-repetition/sm2";
import { useStatsStore } from "./statsStore";

interface FlashcardStore {
  decks: FlashcardDeck[];
  cards: Flashcard[];
  reviews: FlashcardReview[];

  // Current review session
  currentDeckId: string | null;
  currentCardIndex: number;
  sessionCards: Flashcard[];
  isFlipped: boolean;

  // Actions - Decks
  createDeck: (deck: Omit<FlashcardDeck, "id" | "createdAt" | "cardCount">) => FlashcardDeck;
  updateDeck: (deckId: string, updates: Partial<FlashcardDeck>) => void;
  deleteDeck: (deckId: string) => void;
  getDeck: (deckId: string) => FlashcardDeck | undefined;

  // Actions - Cards
  createCard: (card: Omit<Flashcard, "id" | "createdAt" | "easeFactor" | "interval" | "repetitions" | "nextReviewDate">) => Flashcard;
  createCards: (cards: Omit<Flashcard, "id" | "createdAt" | "easeFactor" | "interval" | "repetitions" | "nextReviewDate">[]) => Flashcard[];
  updateCard: (cardId: string, updates: Partial<Flashcard>) => void;
  deleteCard: (cardId: string) => void;
  getCardsForDeck: (deckId: string) => Flashcard[];
  getDueCardsForDeck: (deckId: string) => Flashcard[];

  // Actions - Review Session
  startReviewSession: (deckId: string) => void;
  flipCard: () => void;
  rateCard: (quality: ReviewQuality) => void;
  skipCard: () => void;
  endReviewSession: () => void;
  getCurrentCard: () => Flashcard | null;
  getSessionProgress: () => { current: number; total: number; correct: number };

  // Stats
  getDeckStats: (deckId: string) => ReturnType<typeof getCardStats>;
  getTotalDueCards: () => number;
}

export const useFlashcardStore = create<FlashcardStore>()(
  persist(
    (set, get) => ({
      decks: [],
      cards: [],
      reviews: [],
      currentDeckId: null,
      currentCardIndex: 0,
      sessionCards: [],
      isFlipped: false,

      // Deck actions
      createDeck: (deckData) => {
        const deck: FlashcardDeck = {
          ...deckData,
          id: `deck-${Date.now()}`,
          createdAt: new Date(),
          cardCount: 0,
        };

        set((state) => ({
          decks: [...state.decks, deck],
        }));

        return deck;
      },

      updateDeck: (deckId, updates) => {
        set((state) => ({
          decks: state.decks.map((d) =>
            d.id === deckId ? { ...d, ...updates } : d
          ),
        }));
      },

      deleteDeck: (deckId) => {
        set((state) => ({
          decks: state.decks.filter((d) => d.id !== deckId),
          cards: state.cards.filter((c) => c.deckId !== deckId),
        }));
      },

      getDeck: (deckId) => {
        return get().decks.find((d) => d.id === deckId);
      },

      // Card actions
      createCard: (cardData) => {
        const now = new Date();
        const card: Flashcard = {
          ...cardData,
          id: `card-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          createdAt: now,
          easeFactor: 2.5, // Default SM-2 ease factor
          interval: 0,
          repetitions: 0,
          nextReviewDate: now, // Due immediately for new cards
        };

        set((state) => {
          const newCards = [...state.cards, card];
          const deckCardCount = newCards.filter((c) => c.deckId === card.deckId).length;

          return {
            cards: newCards,
            decks: state.decks.map((d) =>
              d.id === card.deckId ? { ...d, cardCount: deckCardCount } : d
            ),
          };
        });

        return card;
      },

      createCards: (cardsData) => {
        const now = new Date();
        const newCards: Flashcard[] = cardsData.map((cardData, index) => ({
          ...cardData,
          id: `card-${Date.now()}-${index}-${Math.random().toString(36).substr(2, 9)}`,
          createdAt: now,
          easeFactor: 2.5,
          interval: 0,
          repetitions: 0,
          nextReviewDate: now,
        }));

        set((state) => {
          const allCards = [...state.cards, ...newCards];

          // Update deck card counts
          const deckCounts: Record<string, number> = {};
          allCards.forEach((c) => {
            deckCounts[c.deckId] = (deckCounts[c.deckId] || 0) + 1;
          });

          return {
            cards: allCards,
            decks: state.decks.map((d) => ({
              ...d,
              cardCount: deckCounts[d.id] || 0,
            })),
          };
        });

        return newCards;
      },

      updateCard: (cardId, updates) => {
        set((state) => ({
          cards: state.cards.map((c) =>
            c.id === cardId ? { ...c, ...updates } : c
          ),
        }));
      },

      deleteCard: (cardId) => {
        const card = get().cards.find((c) => c.id === cardId);
        if (!card) return;

        set((state) => {
          const newCards = state.cards.filter((c) => c.id !== cardId);
          const deckCardCount = newCards.filter((c) => c.deckId === card.deckId).length;

          return {
            cards: newCards,
            decks: state.decks.map((d) =>
              d.id === card.deckId ? { ...d, cardCount: deckCardCount } : d
            ),
          };
        });
      },

      getCardsForDeck: (deckId) => {
        return get().cards.filter((c) => c.deckId === deckId);
      },

      getDueCardsForDeck: (deckId) => {
        const deckCards = get().cards.filter((c) => c.deckId === deckId);
        return getDueCards(deckCards);
      },

      // Review session actions
      startReviewSession: (deckId) => {
        const dueCards = get().getDueCardsForDeck(deckId);
        const sortedCards = sortCardsByPriority(dueCards);

        set({
          currentDeckId: deckId,
          currentCardIndex: 0,
          sessionCards: sortedCards,
          isFlipped: false,
        });

        // Update deck lastStudied
        get().updateDeck(deckId, { lastStudied: new Date() });
      },

      flipCard: () => {
        set({ isFlipped: true });
      },

      rateCard: (quality) => {
        const { sessionCards, currentCardIndex, currentDeckId } = get();
        const card = sessionCards[currentCardIndex];
        if (!card || !currentDeckId) return;

        // Calculate new SM-2 values
        const sm2Result = calculateSM2(card, quality);

        // Record review
        const review: FlashcardReview = {
          id: `review-${Date.now()}`,
          cardId: card.id,
          deckId: currentDeckId,
          quality,
          reviewedAt: new Date(),
          timeSpent: 0, // Could track this more precisely
        };

        // Update card with new values
        set((state) => ({
          cards: state.cards.map((c) =>
            c.id === card.id
              ? {
                  ...c,
                  ...sm2Result,
                  lastReviewDate: new Date(),
                }
              : c
          ),
          reviews: [...state.reviews, review],
          currentCardIndex: currentCardIndex + 1,
          isFlipped: false,
        }));

        // Record study session if this was the last card
        if (currentCardIndex + 1 >= sessionCards.length) {
          // Record 5 minutes of study time per 10 cards reviewed
          const minutesStudied = Math.max(1, Math.round(sessionCards.length / 2));
          useStatsStore.getState().recordStudySession(minutesStudied);
        }
      },

      skipCard: () => {
        const { currentCardIndex } = get();
        set({
          currentCardIndex: currentCardIndex + 1,
          isFlipped: false,
        });
      },

      endReviewSession: () => {
        set({
          currentDeckId: null,
          currentCardIndex: 0,
          sessionCards: [],
          isFlipped: false,
        });
      },

      getCurrentCard: () => {
        const { sessionCards, currentCardIndex } = get();
        return sessionCards[currentCardIndex] || null;
      },

      getSessionProgress: () => {
        const { sessionCards, currentCardIndex, reviews, currentDeckId } = get();

        // Count correct answers in this session (quality >= 3)
        const sessionReviews = reviews.filter(
          (r) =>
            r.deckId === currentDeckId &&
            new Date(r.reviewedAt).toDateString() === new Date().toDateString()
        );
        const correct = sessionReviews.filter((r) => r.quality >= 3).length;

        return {
          current: currentCardIndex,
          total: sessionCards.length,
          correct,
        };
      },

      // Stats
      getDeckStats: (deckId) => {
        const deckCards = get().getCardsForDeck(deckId);
        return getCardStats(deckCards);
      },

      getTotalDueCards: () => {
        const allDue = get().decks.reduce((sum, deck) => {
          return sum + get().getDueCardsForDeck(deck.id).length;
        }, 0);
        return allDue;
      },
    }),
    {
      name: "dost-flashcards",
    }
  )
);
