export interface QuizQuestion {
  id: string;
  type: "multiple_choice" | "true_false" | "short_answer";
  question: string;
  options?: string[];
  correctAnswer: string;
  explanation?: string;
  difficulty: "easy" | "medium" | "hard";
  topicId?: string;
}

export interface Quiz {
  id: string;
  title: string;
  materialId?: string;
  topicId?: string;
  topicName?: string;
  questions: QuizQuestion[];
  createdAt: Date;
  completedAt?: Date;
  score?: number;
  totalQuestions: number;
}

export interface QuizAttempt {
  id: string;
  quizId: string;
  answers: Record<string, string>;
  score: number;
  completedAt: Date;
  timeSpent: number; // seconds
}

export interface QuizResult {
  questionId: string;
  userAnswer: string;
  isCorrect: boolean;
  correctAnswer: string;
  explanation?: string;
}
