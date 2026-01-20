"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useFlashcardStore } from "@/stores/flashcardStore";

interface CreateDeckModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialCards?: { front: string; back: string }[];
}

export function CreateDeckModal({ isOpen, onClose, initialCards }: CreateDeckModalProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [cardsText, setCardsText] = useState(
    initialCards
      ? initialCards.map((c) => `${c.front}\t${c.back}`).join("\n")
      : ""
  );
  const [isCreating, setIsCreating] = useState(false);

  const createDeck = useFlashcardStore((state) => state.createDeck);
  const createCards = useFlashcardStore((state) => state.createCards);

  const parseCards = (text: string): { front: string; back: string }[] => {
    return text
      .split("\n")
      .filter((line) => line.trim())
      .map((line) => {
        // Support tab or | as separator
        const separator = line.includes("\t") ? "\t" : "|";
        const [front, back] = line.split(separator).map((s) => s.trim());
        return { front: front || "", back: back || "" };
      })
      .filter((card) => card.front && card.back);
  };

  const handleCreate = () => {
    if (!name.trim()) return;

    setIsCreating(true);

    const deck = createDeck({
      name: name.trim(),
      description: description.trim() || undefined,
    });

    const parsedCards = parseCards(cardsText);
    if (parsedCards.length > 0) {
      createCards(
        parsedCards.map((card) => ({
          front: card.front,
          back: card.back,
          deckId: deck.id,
        }))
      );
    }

    setIsCreating(false);
    setName("");
    setDescription("");
    setCardsText("");
    onClose();
  };

  const parsedCardCount = parseCards(cardsText).length;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-lg max-h-[90vh] overflow-auto">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Create Flashcard Deck</CardTitle>
            <Button variant="ghost" size="sm" onClick={onClose}>
              ✕
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="deck-name">Deck Name *</Label>
            <Input
              id="deck-name"
              placeholder="e.g., Biology Chapter 5"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="deck-description">Description</Label>
            <Input
              id="deck-description"
              placeholder="What's this deck about?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="cards">
              Cards (optional)
              <span className="text-muted-foreground ml-2 font-normal">
                {parsedCardCount} card{parsedCardCount !== 1 ? "s" : ""} detected
              </span>
            </Label>
            <Textarea
              id="cards"
              placeholder={"Question 1\tAnswer 1\nQuestion 2\tAnswer 2\n\nUse Tab or | to separate front and back"}
              value={cardsText}
              onChange={(e) => setCardsText(e.target.value)}
              rows={8}
              className="font-mono text-sm"
            />
            <p className="text-xs text-muted-foreground">
              Enter one card per line. Separate front and back with Tab or |
            </p>
          </div>

          <div className="flex gap-2 justify-end pt-4">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleCreate} disabled={!name.trim() || isCreating}>
              {isCreating ? "Creating..." : "Create Deck"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
