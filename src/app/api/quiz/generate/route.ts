import { NextRequest, NextResponse } from "next/server";
import { streamAI, isProviderAvailable } from "@/lib/ai/client";

export const runtime = "nodejs";

const QUIZ_GENERATION_PROMPT = `You are a quiz generator for educational content. Generate quiz questions based on the provided material.

RULES:
1. Create questions that test understanding, not just memorization
2. Include a mix of difficulty levels
3. Make sure all questions can be answered from the provided material
4. For multiple choice, provide 4 options with only 1 correct answer
5. Include brief explanations for why the answer is correct

OUTPUT FORMAT (JSON array):
[
  {
    "type": "multiple_choice",
    "question": "What is X?",
    "options": ["A", "B", "C", "D"],
    "correctAnswer": "B",
    "explanation": "B is correct because...",
    "difficulty": "medium"
  },
  {
    "type": "true_false",
    "question": "Statement about topic",
    "correctAnswer": "true",
    "explanation": "This is true because...",
    "difficulty": "easy"
  }
]

Generate ONLY the JSON array, no other text.`;

export async function POST(req: NextRequest) {
  try {
    const { content, questionCount = 5, topicName } = await req.json();

    if (!content) {
      return NextResponse.json(
        { error: "No content provided" },
        { status: 400 }
      );
    }

    const provider = isProviderAvailable("anthropic") ? "anthropic" : "groq";

    if (!isProviderAvailable(provider)) {
      return NextResponse.json(
        { error: "No AI provider configured" },
        { status: 500 }
      );
    }

    const userPrompt = `Generate ${questionCount} quiz questions${topicName ? ` about "${topicName}"` : ""} based on this content:

<content>
${content.slice(0, 6000)}
</content>

Include a mix of multiple choice (3-4 questions) and true/false (1-2 questions). Vary the difficulty.`;

    // Collect the full response
    let fullResponse = "";
    const stream = streamAI(QUIZ_GENERATION_PROMPT, [{ role: "user", content: userPrompt }], {
      provider,
      temperature: 0.7,
      maxTokens: 2000,
    });

    for await (const chunk of stream) {
      fullResponse += chunk;
    }

    // Parse JSON from response
    try {
      // Find JSON array in response
      const jsonMatch = fullResponse.match(/\[[\s\S]*\]/);
      if (!jsonMatch) {
        throw new Error("No JSON array found in response");
      }

      const questions = JSON.parse(jsonMatch[0]);

      // Validate and add IDs
      const validatedQuestions = questions.map((q: any, i: number) => ({
        id: `q-${Date.now()}-${i}`,
        type: q.type || "multiple_choice",
        question: q.question,
        options: q.options,
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
        difficulty: q.difficulty || "medium",
      }));

      return NextResponse.json({
        success: true,
        questions: validatedQuestions,
      });
    } catch (parseError) {
      console.error("Failed to parse quiz JSON:", parseError);
      return NextResponse.json(
        { error: "Failed to generate valid quiz questions" },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error("Quiz generation error:", error);
    return NextResponse.json(
      { error: "Failed to generate quiz" },
      { status: 500 }
    );
  }
}
