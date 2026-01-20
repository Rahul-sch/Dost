import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Quiz, QuizAttempt, QuizQuestion } from "@/types/quiz";
import { useStatsStore } from "./statsStore";

interface QuizStore {
  quizzes: Quiz[];
  attempts: QuizAttempt[];
  currentQuizId: string | null;
  currentAnswers: Record<string, string>;

  // Actions
  createQuiz: (quiz: Omit<Quiz, "id" | "createdAt">) => Quiz;
  setCurrentQuiz: (quizId: string | null) => void;
  setAnswer: (questionId: string, answer: string) => void;
  submitQuiz: (quizId: string, timeSpent: number) => QuizAttempt;
  getQuiz: (quizId: string) => Quiz | undefined;
  getQuizAttempts: (quizId: string) => QuizAttempt[];
  deleteQuiz: (quizId: string) => void;
  clearCurrentAnswers: () => void;
}

export const useQuizStore = create<QuizStore>()(
  persist(
    (set, get) => ({
      quizzes: [],
      attempts: [],
      currentQuizId: null,
      currentAnswers: {},

      createQuiz: (quizData) => {
        const quiz: Quiz = {
          ...quizData,
          id: `quiz-${Date.now()}`,
          createdAt: new Date(),
        };

        set((state) => ({
          quizzes: [...state.quizzes, quiz],
        }));

        return quiz;
      },

      setCurrentQuiz: (quizId) => {
        set({ currentQuizId: quizId, currentAnswers: {} });
      },

      setAnswer: (questionId, answer) => {
        set((state) => ({
          currentAnswers: { ...state.currentAnswers, [questionId]: answer },
        }));
      },

      submitQuiz: (quizId, timeSpent) => {
        const quiz = get().getQuiz(quizId);
        if (!quiz) throw new Error("Quiz not found");

        const { currentAnswers } = get();

        // Calculate score
        let correct = 0;
        quiz.questions.forEach((q) => {
          if (currentAnswers[q.id]?.toLowerCase() === q.correctAnswer.toLowerCase()) {
            correct++;
          }
        });

        const score = Math.round((correct / quiz.questions.length) * 100);

        const attempt: QuizAttempt = {
          id: `attempt-${Date.now()}`,
          quizId,
          answers: { ...currentAnswers },
          score,
          completedAt: new Date(),
          timeSpent,
        };

        set((state) => ({
          attempts: [...state.attempts, attempt],
          quizzes: state.quizzes.map((q) =>
            q.id === quizId
              ? { ...q, completedAt: new Date(), score }
              : q
          ),
          currentQuizId: null,
          currentAnswers: {},
        }));

        // Record quiz completion for analytics
        useStatsStore.getState().recordQuizCompletion(score);

        return attempt;
      },

      getQuiz: (quizId) => {
        return get().quizzes.find((q) => q.id === quizId);
      },

      getQuizAttempts: (quizId) => {
        return get().attempts.filter((a) => a.quizId === quizId);
      },

      deleteQuiz: (quizId) => {
        set((state) => ({
          quizzes: state.quizzes.filter((q) => q.id !== quizId),
          attempts: state.attempts.filter((a) => a.quizId !== quizId),
        }));
      },

      clearCurrentAnswers: () => {
        set({ currentAnswers: {} });
      },
    }),
    {
      name: "dost-quizzes",
    }
  )
);
