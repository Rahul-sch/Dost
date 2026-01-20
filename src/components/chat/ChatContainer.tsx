"use client";

import { useState, useRef, useEffect } from "react";
import { ChatMessage } from "./ChatMessage";
import { ChatInput } from "./ChatInput";
import { useChatStore } from "@/stores/chatStore";

interface ChatContainerProps {
  topicName?: string;
  confidenceLevel?: number;
  materialContext?: string;
}

export function ChatContainer({ topicName, confidenceLevel, materialContext }: ChatContainerProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [streamingContent, setStreamingContent] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const activeConversation = useChatStore((state) => state.getActiveConversation());
  const addMessage = useChatStore((state) => state.addMessage);
  const createConversation = useChatStore((state) => state.createConversation);

  const messages = activeConversation?.messages || [];

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamingContent]);

  const handleSend = async (content: string) => {
    // Create conversation if none exists
    let conversationId = activeConversation?.id;
    if (!conversationId) {
      const conv = createConversation();
      conversationId = conv.id;
    }

    // Add user message to store
    addMessage(conversationId, {
      role: "user",
      content,
    });

    setIsLoading(true);
    setStreamingContent("");

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: content,
          messages: messages.map((m) => ({ role: m.role, content: m.content })),
          topicName,
          confidenceLevel,
          materialContext: materialContext?.slice(0, 8000), // Limit context size
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to get response");
      }

      // Handle streaming response
      const reader = response.body?.getReader();
      if (!reader) throw new Error("No response body");

      const decoder = new TextDecoder();
      let fullContent = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });

        // Check for [DONE] marker
        if (chunk.includes("[DONE]")) {
          const parts = chunk.split("[DONE]");
          fullContent += parts[0];
          setStreamingContent(fullContent);
          break;
        }

        fullContent += chunk;
        setStreamingContent(fullContent);
      }

      // Add assistant message to store
      addMessage(conversationId, {
        role: "assistant",
        content: fullContent,
      });
      setStreamingContent("");
    } catch (error) {
      console.error("Chat error:", error);
      // Add error message
      addMessage(conversationId, {
        role: "assistant",
        content: error instanceof Error
          ? `Oops! ${error.message}. Make sure you've added your API key to .env.local!`
          : "Sorry, something went wrong. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4">
        {messages.length === 0 && !streamingContent && (
          <div className="h-full flex flex-col items-center justify-center text-center text-muted-foreground">
            <span className="text-6xl mb-4">🎓</span>
            <h2 className="text-xl font-semibold mb-2">Hey! I'm DOST</h2>
            <p className="max-w-md">
              {materialContext ? (
                <>
                  I've loaded your study material! Ask me questions about it,
                  and I'll help you understand it better using the Socratic method.
                </>
              ) : (
                <>
                  I'm here to help you learn, not to give you answers. Ask me about
                  anything you're studying, and I'll guide you with questions to
                  help you discover the solution yourself.
                </>
              )}
            </p>
            <div className="mt-6 flex flex-wrap gap-2 justify-center">
              {materialContext ? (
                [
                  "Summarize the main concepts",
                  "Quiz me on this material",
                  "What are the key terms?",
                  "Help me understand the first section",
                ].map((prompt) => (
                  <button
                    key={prompt}
                    onClick={() => handleSend(prompt)}
                    className="px-3 py-1.5 text-sm bg-muted hover:bg-muted/80 rounded-full transition-colors"
                  >
                    {prompt}
                  </button>
                ))
              ) : (
                [
                  "Help me understand derivatives",
                  "I'm stuck on this physics problem",
                  "Explain photosynthesis",
                  "What's the Pythagorean theorem?",
                ].map((prompt) => (
                  <button
                    key={prompt}
                    onClick={() => handleSend(prompt)}
                    className="px-3 py-1.5 text-sm bg-muted hover:bg-muted/80 rounded-full transition-colors"
                  >
                    {prompt}
                  </button>
                ))
              )}
            </div>
          </div>
        )}

        {messages.map((message) => (
          <ChatMessage
            key={message.id}
            role={message.role}
            content={message.content}
          />
        ))}

        {streamingContent && (
          <ChatMessage
            role="assistant"
            content={streamingContent}
            isStreaming={true}
          />
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="border-t p-4 bg-background">
        <ChatInput
          onSend={handleSend}
          disabled={isLoading}
          placeholder={
            materialContext
              ? "Ask about your study material..."
              : topicName
              ? `Ask about ${topicName}...`
              : "Ask DOST anything about your studies..."
          }
        />
      </div>
    </div>
  );
}
