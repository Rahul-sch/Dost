"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { QuizCard } from "./QuizCard";
import { Quiz } from "@/types/quiz";
import { useQuizStore } from "@/stores/quizStore";

interface QuizPlayerProps {
  quiz: Quiz;
  onComplete: (score: number) => void;
  onCancel: () => void;
}

export function QuizPlayer({ quiz, onComplete, onCancel }: QuizPlayerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showResults, setShowResults] = useState(false);
  const [startTime] = useState(Date.now());

  const currentAnswers = useQuizStore((state) => state.currentAnswers);
  const setAnswer = useQuizStore((state) => state.setAnswer);
  const submitQuiz = useQuizStore((state) => state.submitQuiz);

  const currentQuestion = quiz.questions[currentIndex];
  const answeredCount = Object.keys(currentAnswers).length;
  const progress = (answeredCount / quiz.questions.length) * 100;

  const handleAnswer = (answer: string) => {
    setAnswer(currentQuestion.id, answer);
  };

  const handleNext = () => {
    if (currentIndex < quiz.questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const handleSubmit = () => {
    const timeSpent = Math.round((Date.now() - startTime) / 1000);
    const attempt = submitQuiz(quiz.id, timeSpent);
    setShowResults(true);
    onComplete(attempt.score);
  };

  const calculateCurrentScore = () => {
    let correct = 0;
    quiz.questions.forEach((q) => {
      if (currentAnswers[q.id]?.toLowerCase() === q.correctAnswer.toLowerCase()) {
        correct++;
      }
    });
    return Math.round((correct / quiz.questions.length) * 100);
  };

  if (showResults) {
    const score = calculateCurrentScore();
    const correctCount = quiz.questions.filter(
      (q) => currentAnswers[q.id]?.toLowerCase() === q.correctAnswer.toLowerCase()
    ).length;

    return (
      <div className="space-y-6">
        {/* Score Summary */}
        <Card className="text-center">
          <CardHeader>
            <CardTitle className="text-2xl">Quiz Complete! 🎉</CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-6xl font-bold mb-4 ${
              score >= 80 ? "text-green-500" :
              score >= 60 ? "text-yellow-500" : "text-red-500"
            }`}>
              {score}%
            </div>
            <p className="text-muted-foreground mb-4">
              You got {correctCount} out of {quiz.questions.length} questions correct
            </p>
            <div className="flex justify-center gap-4">
              <Button variant="outline" onClick={onCancel}>
                Back to Quizzes
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Review Questions */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Review Your Answers</h3>
          {quiz.questions.map((question, index) => (
            <QuizCard
              key={question.id}
              question={question}
              questionNumber={index + 1}
              totalQuestions={quiz.questions.length}
              selectedAnswer={currentAnswers[question.id]}
              onAnswer={() => {}}
              showResult={true}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Progress Bar */}
      <div className="max-w-2xl mx-auto">
        <div className="flex justify-between text-sm mb-2">
          <span>{answeredCount} of {quiz.questions.length} answered</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div className="h-2 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-primary transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Question Card */}
      <QuizCard
        question={currentQuestion}
        questionNumber={currentIndex + 1}
        totalQuestions={quiz.questions.length}
        selectedAnswer={currentAnswers[currentQuestion.id]}
        onAnswer={handleAnswer}
      />

      {/* Navigation */}
      <div className="max-w-2xl mx-auto flex items-center justify-between">
        <Button
          variant="outline"
          onClick={handlePrevious}
          disabled={currentIndex === 0}
        >
          ← Previous
        </Button>

        <div className="flex gap-1">
          {quiz.questions.map((q, i) => (
            <button
              key={q.id}
              onClick={() => setCurrentIndex(i)}
              className={`w-8 h-8 rounded-full text-xs font-medium transition-colors ${
                i === currentIndex
                  ? "bg-primary text-primary-foreground"
                  : currentAnswers[q.id]
                  ? "bg-green-100 text-green-700"
                  : "bg-muted hover:bg-muted/80"
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>

        {currentIndex === quiz.questions.length - 1 ? (
          <Button
            onClick={handleSubmit}
            disabled={answeredCount < quiz.questions.length}
          >
            Submit Quiz
          </Button>
        ) : (
          <Button onClick={handleNext}>
            Next →
          </Button>
        )}
      </div>

      {/* Cancel Button */}
      <div className="text-center">
        <Button variant="ghost" size="sm" onClick={onCancel}>
          Cancel Quiz
        </Button>
      </div>
    </div>
  );
}
