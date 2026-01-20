import { NextRequest, NextResponse } from "next/server";
import { callAI } from "@/lib/ai/client";

export async function POST(req: NextRequest) {
  try {
    const { content, cardCount = 10, topicName } = await req.json();

    if (!content) {
      return NextResponse.json(
        { error: "Content is required" },
        { status: 400 }
      );
    }

    const systemPrompt = "You are a flashcard generator for students. Create concise, effective flashcards that help students learn and remember key concepts.";

    const userPrompt = `Based on the following study material, create ${cardCount} flashcards that will help students learn and remember the key concepts.

Study Material:
${content.slice(0, 8000)}

${topicName ? `Topic: ${topicName}` : ""}

Create flashcards that:
1. Cover the most important concepts
2. Use clear, concise language
3. Have specific questions (not too broad)
4. Have clear, memorable answers
5. Progress from basic concepts to more complex ones

Return ONLY a valid JSON array of flashcard objects, each with "front" (question) and "back" (answer) properties. No other text.

Example format:
[
  {"front": "What is photosynthesis?", "back": "The process by which plants convert sunlight, water, and CO2 into glucose and oxygen"},
  {"front": "What organelle is responsible for photosynthesis?", "back": "Chloroplast"}
]`;

    const response = await callAI(
      systemPrompt,
      [{ role: "user", content: userPrompt }],
      { maxTokens: 2000 }
    );

    const responseText = response.content;

    // Parse JSON from response
    const jsonMatch = responseText.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      throw new Error("Failed to parse flashcards from AI response");
    }

    const flashcards = JSON.parse(jsonMatch[0]);

    // Validate structure
    const validatedCards = flashcards
      .filter(
        (card: any) =>
          typeof card.front === "string" &&
          typeof card.back === "string" &&
          card.front.trim() &&
          card.back.trim()
      )
      .map((card: any) => ({
        front: card.front.trim(),
        back: card.back.trim(),
      }));

    return NextResponse.json({ flashcards: validatedCards });
  } catch (error) {
    console.error("Flashcard generation error:", error);
    return NextResponse.json(
      { error: "Failed to generate flashcards" },
      { status: 500 }
    );
  }
}
