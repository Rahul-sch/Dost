"use client";

import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { useChatStore } from "@/stores/chatStore";
import { useMaterialStore } from "@/stores/materialStore";

interface ChatSidebarProps {
  onClose: () => void;
}

export function ChatSidebar({ onClose }: ChatSidebarProps) {
  const conversations = useChatStore((state) => state.conversations);
  const activeConversationId = useChatStore((state) => state.activeConversationId);
  const createConversation = useChatStore((state) => state.createConversation);
  const setActiveConversation = useChatStore((state) => state.setActiveConversation);
  const deleteConversation = useChatStore((state) => state.deleteConversation);
  const selectedMaterialId = useChatStore((state) => state.selectedMaterialId);
  const setSelectedMaterial = useChatStore((state) => state.setSelectedMaterial);

  const materials = useMaterialStore((state) => state.materials);
  const readyMaterials = materials.filter((m) => m.status === "ready");

  const handleNewChat = () => {
    createConversation();
  };

  const handleSelectMaterial = (materialId: string | null) => {
    setSelectedMaterial(materialId);
    // Start a new conversation when selecting a material
    if (materialId) {
      const material = materials.find((m) => m.id === materialId);
      createConversation(`Study: ${material?.title || "Material"}`, materialId);
    }
  };

  return (
    <div className="w-72 border-r bg-muted/30 flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b flex items-center justify-between">
        <h2 className="font-semibold">Chats</h2>
        <Button variant="ghost" size="sm" onClick={onClose}>
          ×
        </Button>
      </div>

      {/* New Chat Button */}
      <div className="p-3">
        <Button
          className="w-full"
          variant="outline"
          onClick={handleNewChat}
        >
          <span className="mr-2">+</span>
          New Chat
        </Button>
      </div>

      {/* Materials Selector */}
      {readyMaterials.length > 0 && (
        <div className="px-3 pb-3">
          <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
            Study Material
          </label>
          <select
            className="w-full mt-1 p-2 text-sm rounded-md border bg-background"
            value={selectedMaterialId || ""}
            onChange={(e) => handleSelectMaterial(e.target.value || null)}
          >
            <option value="">No material selected</option>
            {readyMaterials.map((material) => (
              <option key={material.id} value={material.id}>
                {material.type === "pdf" ? "📄" : "📝"} {material.title}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto">
        {conversations.length === 0 ? (
          <div className="p-4 text-center text-sm text-muted-foreground">
            No conversations yet.
            <br />
            Start a new chat!
          </div>
        ) : (
          <div className="space-y-1 p-2">
            {conversations.map((conv) => (
              <div
                key={conv.id}
                className={`group flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-colors ${
                  conv.id === activeConversationId
                    ? "bg-primary/10 text-primary"
                    : "hover:bg-muted"
                }`}
                onClick={() => setActiveConversation(conv.id)}
              >
                <span className="text-lg">💬</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{conv.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {format(new Date(conv.updatedAt), "MMM d, h:mm a")}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="opacity-0 group-hover:opacity-100"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (confirm("Delete this conversation?")) {
                      deleteConversation(conv.id);
                    }
                  }}
                >
                  🗑️
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      {conversations.length > 0 && (
        <div className="p-3 border-t">
          <p className="text-xs text-muted-foreground text-center">
            {conversations.length} conversation{conversations.length !== 1 ? "s" : ""}
          </p>
        </div>
      )}
    </div>
  );
}
