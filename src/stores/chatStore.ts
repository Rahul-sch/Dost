import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  materialContext?: string; // Reference to material used
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  createdAt: Date;
  updatedAt: Date;
  topicId?: string;
  materialId?: string;
}

interface ChatStore {
  conversations: Conversation[];
  activeConversationId: string | null;
  selectedMaterialId: string | null;

  // Actions
  createConversation: (title?: string, materialId?: string) => Conversation;
  getConversation: (id: string) => Conversation | undefined;
  getActiveConversation: () => Conversation | undefined;
  setActiveConversation: (id: string | null) => void;
  addMessage: (conversationId: string, message: Omit<Message, "id" | "timestamp">) => void;
  updateConversationTitle: (id: string, title: string) => void;
  deleteConversation: (id: string) => void;
  setSelectedMaterial: (materialId: string | null) => void;
  clearAllConversations: () => void;
}

export const useChatStore = create<ChatStore>()(
  persist(
    (set, get) => ({
      conversations: [],
      activeConversationId: null,
      selectedMaterialId: null,

      createConversation: (title, materialId) => {
        const newConversation: Conversation = {
          id: `conv-${Date.now()}`,
          title: title || "New Chat",
          messages: [],
          createdAt: new Date(),
          updatedAt: new Date(),
          materialId,
        };

        set((state) => ({
          conversations: [newConversation, ...state.conversations],
          activeConversationId: newConversation.id,
        }));

        return newConversation;
      },

      getConversation: (id) => {
        return get().conversations.find((c) => c.id === id);
      },

      getActiveConversation: () => {
        const { conversations, activeConversationId } = get();
        if (!activeConversationId) return undefined;
        return conversations.find((c) => c.id === activeConversationId);
      },

      setActiveConversation: (id) => {
        set({ activeConversationId: id });
      },

      addMessage: (conversationId, message) => {
        const newMessage: Message = {
          ...message,
          id: `msg-${Date.now()}`,
          timestamp: new Date(),
        };

        set((state) => ({
          conversations: state.conversations.map((conv) => {
            if (conv.id === conversationId) {
              // Auto-generate title from first user message
              let title = conv.title;
              if (conv.messages.length === 0 && message.role === "user") {
                title = message.content.slice(0, 50) + (message.content.length > 50 ? "..." : "");
              }

              return {
                ...conv,
                title,
                messages: [...conv.messages, newMessage],
                updatedAt: new Date(),
              };
            }
            return conv;
          }),
        }));
      },

      updateConversationTitle: (id, title) => {
        set((state) => ({
          conversations: state.conversations.map((conv) =>
            conv.id === id ? { ...conv, title, updatedAt: new Date() } : conv
          ),
        }));
      },

      deleteConversation: (id) => {
        set((state) => {
          const newConversations = state.conversations.filter((c) => c.id !== id);
          return {
            conversations: newConversations,
            activeConversationId:
              state.activeConversationId === id
                ? newConversations[0]?.id || null
                : state.activeConversationId,
          };
        });
      },

      setSelectedMaterial: (materialId) => {
        set({ selectedMaterialId: materialId });
      },

      clearAllConversations: () => {
        set({ conversations: [], activeConversationId: null });
      },
    }),
    {
      name: "dost-chat",
    }
  )
);
