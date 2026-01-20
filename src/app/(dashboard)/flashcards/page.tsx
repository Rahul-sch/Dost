"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useFlashcardStore } from "@/stores/flashcardStore";
import { DeckCard } from "@/components/flashcards/DeckCard";
import { CreateDeckModal } from "@/components/flashcards/CreateDeckModal";
import { FlashcardView } from "@/components/flashcards/FlashcardView";

export default function FlashcardsPage() {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingDeckId, setEditingDeckId] = useState<string | null>(null);

  const decks = useFlashcardStore((state) => state.decks);
  const currentDeckId = useFlashcardStore((state) => state.currentDeckId);
  const currentCard = useFlashcardStore((state) => state.getCurrentCard());
  const isFlipped = useFlashcardStore((state) => state.isFlipped);
  const sessionProgress = useFlashcardStore((state) => state.getSessionProgress());
  const getTotalDueCards = useFlashcardStore((state) => state.getTotalDueCards);

  const startReviewSession = useFlashcardStore((state) => state.startReviewSession);
  const flipCard = useFlashcardStore((state) => state.flipCard);
  const rateCard = useFlashcardStore((state) => state.rateCard);
  const skipCard = useFlashcardStore((state) => state.skipCard);
  const endReviewSession = useFlashcardStore((state) => state.endReviewSession);
  const deleteDeck = useFlashcardStore((state) => state.deleteDeck);

  const totalDue = getTotalDueCards();

  // If in review session, show the review UI
  if (currentDeckId && currentCard) {
    return (
      <div className="p-6 max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Review Session</h1>
          <Button variant="outline" onClick={endReviewSession}>
            End Session
          </Button>
        </div>

        <FlashcardView
          card={currentCard}
          isFlipped={isFlipped}
          onFlip={flipCard}
          onRate={rateCard}
          onSkip={skipCard}
          showProgress={{
            current: sessionProgress.current,
            total: sessionProgress.total,
          }}
        />
      </div>
    );
  }

  // Session complete
  if (currentDeckId && !currentCard) {
    return (
      <div className="p-6 max-w-md mx-auto text-center">
        <Card>
          <CardContent className="pt-6">
            <div className="text-6xl mb-4">🎉</div>
            <h2 className="text-2xl font-bold mb-2">Session Complete!</h2>
            <p className="text-muted-foreground mb-4">
              You reviewed {sessionProgress.total} card{sessionProgress.total !== 1 ? "s" : ""}.
              {sessionProgress.correct > 0 && (
                <> Got {sessionProgress.correct} correct!</>
              )}
            </p>
            <Button onClick={endReviewSession} className="w-full">
              Back to Decks
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Deck list view
  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Flashcards</h1>
          <p className="text-muted-foreground">
            {totalDue > 0
              ? `${totalDue} card${totalDue !== 1 ? "s" : ""} due for review`
              : "Create decks to study with spaced repetition"}
          </p>
        </div>
        <Button onClick={() => setShowCreateModal(true)}>
          + New Deck
        </Button>
      </div>

      {/* Due cards summary */}
      {totalDue > 0 && (
        <Card className="mb-6 border-orange-200 bg-orange-50">
          <CardContent className="py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-2xl">📚</span>
                <div>
                  <p className="font-medium">Cards due for review</p>
                  <p className="text-sm text-muted-foreground">
                    {totalDue} card{totalDue !== 1 ? "s" : ""} across your decks
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Decks grid */}
      {decks.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {decks.map((deck) => (
            <DeckCard
              key={deck.id}
              deck={deck}
              onStudy={() => startReviewSession(deck.id)}
              onEdit={() => setEditingDeckId(deck.id)}
              onDelete={() => {
                if (confirm(`Delete "${deck.name}" and all its cards?`)) {
                  deleteDeck(deck.id);
                }
              }}
            />
          ))}
        </div>
      ) : (
        <Card>
          <CardHeader className="text-center">
            <div className="text-4xl mb-2">📇</div>
            <CardTitle>No flashcard decks yet</CardTitle>
            <CardDescription>
              Create your first deck to start learning with spaced repetition
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <Button onClick={() => setShowCreateModal(true)}>
              Create Your First Deck
            </Button>
          </CardContent>
        </Card>
      )}

      {/* How it works */}
      <Card className="mt-8">
        <CardHeader>
          <CardTitle className="text-lg">How Spaced Repetition Works</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground space-y-2">
          <p>
            <strong>🧠 SM-2 Algorithm:</strong> DOST uses the proven SuperMemo 2 algorithm
            to schedule your reviews at optimal intervals.
          </p>
          <p>
            <strong>📈 Adaptive Learning:</strong> Cards you find easy appear less often.
            Difficult cards are shown more frequently until you master them.
          </p>
          <p>
            <strong>⏰ Daily Reviews:</strong> Try to review your due cards every day for
            the best retention.
          </p>
        </CardContent>
      </Card>

      {/* Create Modal */}
      <CreateDeckModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
      />
    </div>
  );
}
