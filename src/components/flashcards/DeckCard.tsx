"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FlashcardDeck } from "@/types/flashcard";
import { useFlashcardStore } from "@/stores/flashcardStore";
import { estimateReviewTime } from "@/lib/spaced-repetition/sm2";
import { formatDistanceToNow } from "date-fns";

interface DeckCardProps {
  deck: FlashcardDeck;
  onStudy: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function DeckCard({ deck, onStudy, onEdit, onDelete }: DeckCardProps) {
  const getDeckStats = useFlashcardStore((state) => state.getDeckStats);
  const getDueCardsForDeck = useFlashcardStore((state) => state.getDueCardsForDeck);

  const stats = getDeckStats(deck.id);
  const dueCards = getDueCardsForDeck(deck.id);
  const estimatedTime = estimateReviewTime(dueCards.length);

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <CardTitle className="text-lg">{deck.name}</CardTitle>
          <div className="flex gap-1">
            <Button variant="ghost" size="sm" onClick={onEdit}>
              ✏️
            </Button>
            <Button variant="ghost" size="sm" onClick={onDelete}>
              🗑️
            </Button>
          </div>
        </div>
        {deck.description && (
          <p className="text-sm text-muted-foreground">{deck.description}</p>
        )}
      </CardHeader>
      <CardContent>
        {/* Stats */}
        <div className="grid grid-cols-3 gap-2 text-center mb-4">
          <div className="bg-muted/50 rounded-lg p-2">
            <div className="text-lg font-bold">{stats.total}</div>
            <div className="text-xs text-muted-foreground">Total</div>
          </div>
          <div className={`rounded-lg p-2 ${dueCards.length > 0 ? "bg-orange-100" : "bg-muted/50"}`}>
            <div className={`text-lg font-bold ${dueCards.length > 0 ? "text-orange-600" : ""}`}>
              {dueCards.length}
            </div>
            <div className="text-xs text-muted-foreground">Due</div>
          </div>
          <div className="bg-muted/50 rounded-lg p-2">
            <div className="text-lg font-bold">{stats.mature}</div>
            <div className="text-xs text-muted-foreground">Mastered</div>
          </div>
        </div>

        {/* Progress bar */}
        {stats.total > 0 && (
          <div className="mb-4">
            <div className="h-2 bg-muted rounded-full overflow-hidden flex">
              <div
                className="bg-green-500"
                style={{ width: `${(stats.mature / stats.total) * 100}%` }}
              />
              <div
                className="bg-blue-500"
                style={{ width: `${(stats.learning / stats.total) * 100}%` }}
              />
              <div
                className="bg-gray-300"
                style={{ width: `${(stats.new / stats.total) * 100}%` }}
              />
            </div>
            <div className="flex justify-between text-[10px] text-muted-foreground mt-1">
              <span>🟢 Mastered</span>
              <span>🔵 Learning</span>
              <span>⚪ New</span>
            </div>
          </div>
        )}

        {/* Last studied */}
        {deck.lastStudied && (
          <p className="text-xs text-muted-foreground mb-3">
            Last studied {formatDistanceToNow(new Date(deck.lastStudied), { addSuffix: true })}
          </p>
        )}

        {/* Study button */}
        {dueCards.length > 0 ? (
          <Button className="w-full" onClick={onStudy}>
            Study {dueCards.length} Card{dueCards.length !== 1 ? "s" : ""} (~{estimatedTime}m)
          </Button>
        ) : stats.total > 0 ? (
          <Button variant="outline" className="w-full" disabled>
            ✓ All caught up!
          </Button>
        ) : (
          <Button variant="outline" className="w-full" onClick={onEdit}>
            Add cards to get started
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
