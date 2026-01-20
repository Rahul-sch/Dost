import Groq from "groq-sdk";
import { AIMessage, AIResponse } from "@/types/ai";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

// Groq model options
const GROQ_MODEL = "llama-3.1-70b-versatile";

export async function callGroq(
  systemPrompt: string,
  messages: AIMessage[],
  options?: {
    maxTokens?: number;
    temperature?: number;
  }
): Promise<AIResponse> {
  const { maxTokens = 1024, temperature = 0.7 } = options || {};

  const response = await groq.chat.completions.create({
    model: GROQ_MODEL,
    max_tokens: maxTokens,
    temperature,
    messages: [
      { role: "system", content: systemPrompt },
      ...messages.map((m) => ({
        role: m.role as "user" | "assistant" | "system",
        content: m.content,
      })),
    ],
  });

  const content = response.choices[0]?.message?.content || "";

  return {
    content,
    model: response.model,
    tokens: response.usage?.total_tokens || 0,
  };
}

export async function* streamGroq(
  systemPrompt: string,
  messages: AIMessage[],
  options?: {
    maxTokens?: number;
    temperature?: number;
  }
): AsyncGenerator<string, AIResponse, unknown> {
  const { maxTokens = 1024, temperature = 0.7 } = options || {};

  const stream = await groq.chat.completions.create({
    model: GROQ_MODEL,
    max_tokens: maxTokens,
    temperature,
    stream: true,
    messages: [
      { role: "system", content: systemPrompt },
      ...messages.map((m) => ({
        role: m.role as "user" | "assistant" | "system",
        content: m.content,
      })),
    ],
  });

  let fullContent = "";
  let totalTokens = 0;

  for await (const chunk of stream) {
    const delta = chunk.choices[0]?.delta?.content;
    if (delta) {
      fullContent += delta;
      yield delta;
    }

    // Groq provides usage in the final chunk
    if (chunk.x_groq?.usage) {
      totalTokens = chunk.x_groq.usage.total_tokens;
    }
  }

  return {
    content: fullContent,
    model: GROQ_MODEL,
    tokens: totalTokens,
  };
}
