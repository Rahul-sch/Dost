"use client";

import { useState } from "react";
import { ChatContainer } from "@/components/chat/ChatContainer";
import { ChatSidebar } from "@/components/chat/ChatSidebar";
import { Button } from "@/components/ui/button";
import { useChatStore } from "@/stores/chatStore";
import { useMaterialStore } from "@/stores/materialStore";

export default function ChatPage() {
  const [showSidebar, setShowSidebar] = useState(true);
  const activeConversation = useChatStore((state) => state.getActiveConversation());
  const selectedMaterialId = useChatStore((state) => state.selectedMaterialId);
  const materials = useMaterialStore((state) => state.materials);

  const selectedMaterial = selectedMaterialId
    ? materials.find((m) => m.id === selectedMaterialId)
    : null;

  return (
    <div className="h-screen flex">
      {/* Sidebar */}
      {showSidebar && (
        <ChatSidebar onClose={() => setShowSidebar(false)} />
      )}

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="h-16 border-b flex items-center justify-between px-6 bg-card">
          <div className="flex items-center gap-4">
            {!showSidebar && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowSidebar(true)}
              >
                ☰
              </Button>
            )}
            <div>
              <h1 className="text-lg font-semibold">
                {activeConversation?.title || "Chat with DOST"}
              </h1>
              <p className="text-sm text-muted-foreground">
                {selectedMaterial ? (
                  <span className="flex items-center gap-1">
                    <span>📄</span>
                    Studying: {selectedMaterial.title}
                  </span>
                ) : (
                  "Your Socratic study companion"
                )}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span className="inline-block w-2 h-2 rounded-full bg-green-500" />
            Ready to help
          </div>
        </header>

        {/* Chat Container */}
        <div className="flex-1 overflow-hidden">
          <ChatContainer materialContext={selectedMaterial?.content} />
        </div>
      </div>
    </div>
  );
}
