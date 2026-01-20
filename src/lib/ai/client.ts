import { AIMessage, AIProvider, AIResponse } from "@/types/ai";
import { callAnthropic, streamAnthropic } from "./anthropic";
import { callGroq, streamGroq } from "./groq";

interface AIClientOptions {
  maxTokens?: number;
  temperature?: number;
}

/**
 * Get the available AI provider based on environment variables
 */
export function getAvailableProvider(): AIProvider {
  if (process.env.ANTHROPIC_API_KEY) {
    return "anthropic";
  }
  if (process.env.GROQ_API_KEY) {
    return "groq";
  }
  throw new Error("No AI provider configured. Set ANTHROPIC_API_KEY or GROQ_API_KEY");
}

/**
 * Check if a specific provider is available
 */
export function isProviderAvailable(provider: AIProvider): boolean {
  switch (provider) {
    case "anthropic":
      return !!process.env.ANTHROPIC_API_KEY;
    case "groq":
      return !!process.env.GROQ_API_KEY;
    default:
      return false;
  }
}

/**
 * Call AI with automatic provider selection or specified provider
 */
export async function callAI(
  systemPrompt: string,
  messages: AIMessage[],
  options?: AIClientOptions & { provider?: AIProvider }
): Promise<AIResponse> {
  const provider = options?.provider || getAvailableProvider();

  switch (provider) {
    case "anthropic":
      return callAnthropic(systemPrompt, messages, options);
    case "groq":
      return callGroq(systemPrompt, messages, options);
    default:
      throw new Error(`Unknown provider: ${provider}`);
  }
}

/**
 * Stream AI response with automatic provider selection
 */
export async function* streamAI(
  systemPrompt: string,
  messages: AIMessage[],
  options?: AIClientOptions & { provider?: AIProvider }
): AsyncGenerator<string, AIResponse, unknown> {
  const provider = options?.provider || getAvailableProvider();

  switch (provider) {
    case "anthropic":
      return yield* streamAnthropic(systemPrompt, messages, options);
    case "groq":
      return yield* streamGroq(systemPrompt, messages, options);
    default:
      throw new Error(`Unknown provider: ${provider}`);
  }
}

/**
 * Create a streaming response for Next.js API routes
 */
export function createStreamResponse(
  stream: AsyncGenerator<string, AIResponse, unknown>
): ReadableStream {
  const encoder = new TextEncoder();

  return new ReadableStream({
    async start(controller) {
      try {
        let result = await stream.next();

        while (!result.done) {
          controller.enqueue(encoder.encode(result.value));
          result = await stream.next();
        }

        // Send final metadata
        if (result.value) {
          controller.enqueue(
            encoder.encode(`\n\n[DONE]${JSON.stringify(result.value)}`)
          );
        }

        controller.close();
      } catch (error) {
        controller.error(error);
      }
    },
  });
}
