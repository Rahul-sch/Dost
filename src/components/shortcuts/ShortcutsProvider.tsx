"use client";

import { useState, useEffect, createContext, useContext, ReactNode } from "react";
import { useNavigationShortcuts, useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import { KeyboardShortcutsModal } from "./KeyboardShortcutsModal";

interface ShortcutsContextValue {
  showShortcuts: () => void;
  hideShortcuts: () => void;
}

const ShortcutsContext = createContext<ShortcutsContextValue | null>(null);

export function useShortcutsModal() {
  const context = useContext(ShortcutsContext);
  if (!context) {
    throw new Error("useShortcutsModal must be used within ShortcutsProvider");
  }
  return context;
}

interface ShortcutsProviderProps {
  children: ReactNode;
}

export function ShortcutsProvider({ children }: ShortcutsProviderProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Enable navigation shortcuts
  useNavigationShortcuts();

  // ? key to show shortcuts modal
  useKeyboardShortcuts([
    {
      key: "?",
      shift: true, // ? is Shift + /
      description: "Show keyboard shortcuts",
      action: () => setIsModalOpen(true),
    },
    {
      key: "/",
      shift: true, // ? is Shift + /
      description: "Show keyboard shortcuts",
      action: () => setIsModalOpen(true),
    },
  ]);

  const value: ShortcutsContextValue = {
    showShortcuts: () => setIsModalOpen(true),
    hideShortcuts: () => setIsModalOpen(false),
  };

  return (
    <ShortcutsContext.Provider value={value}>
      {children}
      <KeyboardShortcutsModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </ShortcutsContext.Provider>
  );
}
