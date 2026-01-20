"use client";

import { useState } from "react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { QuizPlayer } from "@/components/quiz/QuizPlayer";
import { useQuizStore } from "@/stores/quizStore";
import { useMaterialStore } from "@/stores/materialStore";
import { Quiz } from "@/types/quiz";

export default function QuizPage() {
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedMaterialId, setSelectedMaterialId] = useState<string>("");

  const quizzes = useQuizStore((state) => state.quizzes);
  const createQuiz = useQuizStore((state) => state.createQuiz);
  const deleteQuiz = useQuizStore((state) => state.deleteQuiz);
  const setCurrentQuiz = useQuizStore((state) => state.setCurrentQuiz);

  const materials = useMaterialStore((state) => state.materials);
  const readyMaterials = materials.filter((m) => m.status === "ready");

  const handleGenerateQuiz = async () => {
    if (!selectedMaterialId) {
      alert("Please select a material to generate quiz from");
      return;
    }

    const material = materials.find((m) => m.id === selectedMaterialId);
    if (!material || !material.content) {
      alert("Selected material has no content");
      return;
    }

    setIsGenerating(true);

    try {
      const response = await fetch("/api/quiz/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: material.content,
          questionCount: 5,
          topicName: material.title,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to generate quiz");
      }

      const quiz = createQuiz({
        title: `${material.title} Quiz`,
        materialId: material.id,
        questions: data.questions,
        totalQuestions: data.questions.length,
      });

      // Start the quiz immediately
      setCurrentQuiz(quiz.id);
      setActiveQuiz(quiz);
    } catch (error) {
      console.error("Quiz generation error:", error);
      alert(error instanceof Error ? error.message : "Failed to generate quiz");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleStartQuiz = (quiz: Quiz) => {
    setCurrentQuiz(quiz.id);
    setActiveQuiz(quiz);
  };

  const handleQuizComplete = (score: number) => {
    // Quiz is automatically saved by the store
    console.log("Quiz completed with score:", score);
  };

  const handleExitQuiz = () => {
    setActiveQuiz(null);
    setCurrentQuiz(null);
  };

  // Show quiz player if there's an active quiz
  if (activeQuiz) {
    return (
      <div className="p-6">
        <QuizPlayer
          quiz={activeQuiz}
          onComplete={handleQuizComplete}
          onCancel={handleExitQuiz}
        />
      </div>
    );
  }

  const getScoreColor = (score?: number) => {
    if (score === undefined) return "";
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Quizzes</h1>
        <p className="text-muted-foreground">
          Test your knowledge with AI-generated quizzes
        </p>
      </div>

      {/* Generate Quiz Section */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-lg">Generate New Quiz</CardTitle>
          <CardDescription>
            Create a quiz from your study materials
          </CardDescription>
        </CardHeader>
        <CardContent>
          {readyMaterials.length === 0 ? (
            <p className="text-muted-foreground text-sm">
              Upload some study materials first to generate quizzes from them.
            </p>
          ) : (
            <div className="flex gap-4 items-end">
              <div className="flex-1">
                <label className="text-sm font-medium block mb-2">
                  Select Material
                </label>
                <select
                  className="w-full p-2 rounded-md border bg-background"
                  value={selectedMaterialId}
                  onChange={(e) => setSelectedMaterialId(e.target.value)}
                >
                  <option value="">Choose a material...</option>
                  {readyMaterials.map((material) => (
                    <option key={material.id} value={material.id}>
                      {material.type === "pdf" ? "📄" : "📝"} {material.title}
                    </option>
                  ))}
                </select>
              </div>
              <Button
                onClick={handleGenerateQuiz}
                disabled={!selectedMaterialId || isGenerating}
              >
                {isGenerating ? "Generating..." : "Generate Quiz"}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quiz List */}
      {quizzes.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <span className="text-6xl mb-4 block">📝</span>
            <h2 className="text-xl font-semibold mb-2">No quizzes yet</h2>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              Generate a quiz from your study materials to test your knowledge.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {quizzes.map((quiz) => (
            <Card key={quiz.id}>
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-base">{quiz.title}</CardTitle>
                    <CardDescription>
                      {quiz.totalQuestions} questions
                    </CardDescription>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      if (confirm("Delete this quiz?")) {
                        deleteQuiz(quiz.id);
                      }
                    }}
                  >
                    🗑️
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {quiz.score !== undefined ? (
                  <div className="mb-4">
                    <div className={`text-2xl font-bold ${getScoreColor(quiz.score)}`}>
                      {quiz.score}%
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Completed {format(new Date(quiz.completedAt!), "MMM d, yyyy")}
                    </p>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground mb-4">
                    Not attempted yet
                  </p>
                )}

                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  onClick={() => handleStartQuiz(quiz)}
                >
                  {quiz.score !== undefined ? "Retake Quiz" : "Start Quiz"}
                </Button>

                <p className="text-xs text-muted-foreground mt-2 text-center">
                  Created {format(new Date(quiz.createdAt), "MMM d, yyyy")}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* How it works */}
      {quizzes.length === 0 && (
        <div className="mt-8">
          <h2 className="text-lg font-semibold mb-4">How Quizzes Work</h2>
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <span>1️⃣</span> Upload Material
                </CardTitle>
                <CardDescription>
                  Add PDFs or Notion notes in the Materials section
                </CardDescription>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <span>2️⃣</span> Generate Quiz
                </CardTitle>
                <CardDescription>
                  AI creates questions based on your content
                </CardDescription>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <span>3️⃣</span> Test Yourself
                </CardTitle>
                <CardDescription>
                  Take the quiz and see detailed explanations
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
