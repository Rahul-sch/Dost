import Anthropic from "@anthropic-ai/sdk";
import { AIMessage, AIResponse } from "@/types/ai";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function callAnthropic(
  systemPrompt: string,
  messages: AIMessage[],
  options?: {
    maxTokens?: number;
    temperature?: number;
  }
): Promise<AIResponse> {
  const { maxTokens = 1024, temperature = 0.7 } = options || {};

  const response = await anthropic.messages.create({
    model: "claude-3-5-sonnet-20241022",
    max_tokens: maxTokens,
    temperature,
    system: systemPrompt,
    messages: messages.map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    })),
  });

  const textContent = response.content.find((block) => block.type === "text");
  const content = textContent && "text" in textContent ? textContent.text : "";

  return {
    content,
    model: response.model,
    tokens: response.usage.input_tokens + response.usage.output_tokens,
  };
}

export async function* streamAnthropic(
  systemPrompt: string,
  messages: AIMessage[],
  options?: {
    maxTokens?: number;
    temperature?: number;
  }
): AsyncGenerator<string, AIResponse, unknown> {
  const { maxTokens = 1024, temperature = 0.7 } = options || {};

  const stream = anthropic.messages.stream({
    model: "claude-3-5-sonnet-20241022",
    max_tokens: maxTokens,
    temperature,
    system: systemPrompt,
    messages: messages.map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    })),
  });

  let fullContent = "";
  let totalTokens = 0;

  for await (const event of stream) {
    if (
      event.type === "content_block_delta" &&
      event.delta.type === "text_delta"
    ) {
      fullContent += event.delta.text;
      yield event.delta.text;
    }

    if (event.type === "message_delta" && event.usage) {
      totalTokens = event.usage.output_tokens;
    }
  }

  const finalMessage = await stream.finalMessage();

  return {
    content: fullContent,
    model: finalMessage.model,
    tokens: finalMessage.usage.input_tokens + finalMessage.usage.output_tokens,
  };
}
