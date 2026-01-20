"use client";

import { useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";

export interface Shortcut {
  key: string;
  ctrl?: boolean;
  alt?: boolean;
  shift?: boolean;
  description: string;
  action: () => void;
}

export const useKeyboardShortcuts = (shortcuts: Shortcut[]) => {
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      // Don't trigger shortcuts when typing in inputs
      const target = event.target as HTMLElement;
      if (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable
      ) {
        // Allow Escape key even in inputs
        if (event.key !== "Escape") {
          return;
        }
      }

      for (const shortcut of shortcuts) {
        const ctrlMatch = shortcut.ctrl ? (event.ctrlKey || event.metaKey) : !(event.ctrlKey || event.metaKey);
        const altMatch = shortcut.alt ? event.altKey : !event.altKey;
        const shiftMatch = shortcut.shift ? event.shiftKey : !event.shiftKey;
        const keyMatch = event.key.toLowerCase() === shortcut.key.toLowerCase();

        if (ctrlMatch && altMatch && shiftMatch && keyMatch) {
          event.preventDefault();
          shortcut.action();
          return;
        }
      }
    },
    [shortcuts]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);
};

// Navigation shortcuts hook
export const useNavigationShortcuts = () => {
  const router = useRouter();

  const shortcuts: Shortcut[] = [
    {
      key: "h",
      alt: true,
      description: "Go to Home",
      action: () => router.push("/"),
    },
    {
      key: "c",
      alt: true,
      description: "Go to Chat",
      action: () => router.push("/chat"),
    },
    {
      key: "p",
      alt: true,
      description: "Go to Plans",
      action: () => router.push("/plans"),
    },
    {
      key: "t",
      alt: true,
      description: "Go to Timer",
      action: () => router.push("/timer"),
    },
    {
      key: "m",
      alt: true,
      description: "Go to Materials",
      action: () => router.push("/materials"),
    },
    {
      key: "q",
      alt: true,
      description: "Go to Quizzes",
      action: () => router.push("/quiz"),
    },
    {
      key: "f",
      alt: true,
      description: "Go to Flashcards",
      action: () => router.push("/flashcards"),
    },
    {
      key: "a",
      alt: true,
      description: "Go to Analytics",
      action: () => router.push("/analytics"),
    },
    {
      key: "s",
      alt: true,
      description: "Go to Settings",
      action: () => router.push("/settings"),
    },
  ];

  useKeyboardShortcuts(shortcuts);

  return shortcuts;
};

// All shortcuts for display
export const ALL_SHORTCUTS = [
  { keys: "Alt + H", description: "Go to Home" },
  { keys: "Alt + C", description: "Go to Chat" },
  { keys: "Alt + P", description: "Go to Plans" },
  { keys: "Alt + T", description: "Go to Timer" },
  { keys: "Alt + M", description: "Go to Materials" },
  { keys: "Alt + F", description: "Go to Flashcards" },
  { keys: "Alt + Q", description: "Go to Quizzes" },
  { keys: "Alt + A", description: "Go to Analytics" },
  { keys: "Alt + S", description: "Go to Settings" },
  { keys: "?", description: "Show keyboard shortcuts" },
  { keys: "Escape", description: "Close modals / Cancel" },
  { keys: "Enter", description: "Send message (in chat)" },
  { keys: "Space", description: "Start/Pause timer / Flip card" },
  { keys: "1-4", description: "Rate flashcard (in review)" },
];
