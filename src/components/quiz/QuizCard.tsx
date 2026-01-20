"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { QuizQuestion } from "@/types/quiz";

interface QuizCardProps {
  question: QuizQuestion;
  questionNumber: number;
  totalQuestions: number;
  selectedAnswer?: string;
  onAnswer: (answer: string) => void;
  showResult?: boolean;
}

export function QuizCard({
  question,
  questionNumber,
  totalQuestions,
  selectedAnswer,
  onAnswer,
  showResult,
}: QuizCardProps) {
  const isCorrect = selectedAnswer?.toLowerCase() === question.correctAnswer.toLowerCase();

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "easy": return "bg-green-100 text-green-700";
      case "medium": return "bg-yellow-100 text-yellow-700";
      case "hard": return "bg-red-100 text-red-700";
      default: return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-muted-foreground">
            Question {questionNumber} of {totalQuestions}
          </span>
          <span className={`text-xs px-2 py-1 rounded ${getDifficultyColor(question.difficulty)}`}>
            {question.difficulty}
          </span>
        </div>
        <CardTitle className="text-lg">{question.question}</CardTitle>
      </CardHeader>
      <CardContent>
        {question.type === "multiple_choice" && question.options && (
          <div className="space-y-2">
            {question.options.map((option, index) => {
              const isSelected = selectedAnswer === option;
              const isCorrectOption = option.toLowerCase() === question.correctAnswer.toLowerCase();

              let buttonClass = "w-full justify-start text-left p-4 h-auto";

              if (showResult) {
                if (isCorrectOption) {
                  buttonClass += " bg-green-100 border-green-500 text-green-800";
                } else if (isSelected && !isCorrectOption) {
                  buttonClass += " bg-red-100 border-red-500 text-red-800";
                }
              } else if (isSelected) {
                buttonClass += " bg-primary/10 border-primary";
              }

              return (
                <Button
                  key={index}
                  variant="outline"
                  className={buttonClass}
                  onClick={() => !showResult && onAnswer(option)}
                  disabled={showResult}
                >
                  <span className="font-medium mr-3">
                    {String.fromCharCode(65 + index)}.
                  </span>
                  {option}
                  {showResult && isCorrectOption && (
                    <span className="ml-auto">✓</span>
                  )}
                  {showResult && isSelected && !isCorrectOption && (
                    <span className="ml-auto">✗</span>
                  )}
                </Button>
              );
            })}
          </div>
        )}

        {question.type === "true_false" && (
          <div className="flex gap-4">
            {["True", "False"].map((option) => {
              const isSelected = selectedAnswer?.toLowerCase() === option.toLowerCase();
              const isCorrectOption = option.toLowerCase() === question.correctAnswer.toLowerCase();

              let buttonClass = "flex-1 p-4 h-auto";

              if (showResult) {
                if (isCorrectOption) {
                  buttonClass += " bg-green-100 border-green-500 text-green-800";
                } else if (isSelected && !isCorrectOption) {
                  buttonClass += " bg-red-100 border-red-500 text-red-800";
                }
              } else if (isSelected) {
                buttonClass += " bg-primary/10 border-primary";
              }

              return (
                <Button
                  key={option}
                  variant="outline"
                  className={buttonClass}
                  onClick={() => !showResult && onAnswer(option)}
                  disabled={showResult}
                >
                  {option}
                  {showResult && isCorrectOption && " ✓"}
                  {showResult && isSelected && !isCorrectOption && " ✗"}
                </Button>
              );
            })}
          </div>
        )}

        {/* Explanation */}
        {showResult && question.explanation && (
          <div className={`mt-4 p-4 rounded-lg ${isCorrect ? "bg-green-50" : "bg-red-50"}`}>
            <p className="text-sm font-medium mb-1">
              {isCorrect ? "✓ Correct!" : "✗ Incorrect"}
            </p>
            <p className="text-sm text-muted-foreground">{question.explanation}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
