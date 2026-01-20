import { NextRequest, NextResponse } from "next/server";
import { streamAI, createStreamResponse, isProviderAvailable } from "@/lib/ai/client";
import { buildSocraticPrompt } from "@/lib/ai/prompts/socratic";
import { detectHomeworkRequest, detectFrustration, detectPartialProgress, shouldGiveHint } from "@/lib/ai/detection";
import { AIMessage } from "@/types/ai";
import { ConversationState } from "@/types/chat";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { message, messages = [], topicName, confidenceLevel, provider, materialContext } = body;

    // Check if any provider is available
    const selectedProvider = provider || (isProviderAvailable("anthropic") ? "anthropic" : "groq");

    if (!isProviderAvailable(selectedProvider)) {
      return NextResponse.json(
        {
          error: "No AI provider configured",
          message: "Please add ANTHROPIC_API_KEY or GROQ_API_KEY to your .env.local file"
        },
        { status: 500 }
      );
    }

    // Detect homework request
    const homeworkDetection = detectHomeworkRequest(message);

    // Calculate conversation state from message history
    const conversationState: ConversationState = {
      questionsAsked: messages.filter((m: AIMessage) => m.role === "assistant").length,
      studentAttempts: messages.filter((m: AIMessage) => m.role === "user").length,
      frustrationSignals: detectFrustration(message),
      partialProgress: detectPartialProgress(message),
      timeInConversation: Math.min(messages.length * 2, 30), // Rough estimate
    };

    // Determine if we should hint
    const hintDecision = shouldGiveHint(conversationState);

    // Build the prompt with context
    let systemPrompt = buildSocraticPrompt({
      topicName,
      confidenceLevel,
      isHomeworkRequest: homeworkDetection.isHomework,
      hintLevel: hintDecision.giveHint ? hintDecision.hintLevel : undefined,
    });

    // Add material context if provided
    if (materialContext) {
      systemPrompt += `\n\n## STUDY MATERIAL CONTEXT

The student has uploaded study material. Use this content to help them learn:

<material>
${materialContext}
</material>

When referencing this material:
- Help them understand concepts from it
- Ask questions that guide them to find answers in the material
- Quiz them on key concepts
- Don't just quote the material back - help them engage with it critically`;
    }

    // Prepare messages for AI
    const aiMessages: AIMessage[] = [
      ...messages.map((m: { role: string; content: string }) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      })),
      { role: "user" as const, content: message },
    ];

    // Stream the response
    const stream = streamAI(systemPrompt, aiMessages, {
      provider: selectedProvider,
      temperature: 0.7,
      maxTokens: 500, // Keep responses concise
    });

    return new NextResponse(createStreamResponse(stream), {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "X-Homework-Detected": homeworkDetection.isHomework.toString(),
        "X-Hint-Given": hintDecision.giveHint.toString(),
      },
    });
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      { error: "Failed to process chat request" },
      { status: 500 }
    );
  }
}
