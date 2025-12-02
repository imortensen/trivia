export interface Category {
  id: string;
  name: string;
  description: string;
  icon: string;
}

export interface Question {
  id: string;
  text: string;
  options: string[];
  correctAnswer: number;
  category: string;
}

export interface GameState {
  status: 'setup' | 'loading' | 'playing' | 'results';
  category: Category | null;
  questionCount: number;
  questions: Question[];
  currentQuestionIndex: number;
  selectedAnswer: number | null;
  hasSubmitted: boolean;
  score: number;
  answers: { questionId: string; selected: number; correct: boolean }[];
}

export interface GameStats {
  totalGames: number;
  totalQuestions: number;
  totalCorrect: number;
  averageScore: number;
  bestScore: number;
  categoryStats: Record<string, { games: number; correct: number; total: number }>;
  history: GameHistoryItem[];
}

export interface GameHistoryItem {
  id: string;
  date: string;
  category: string;
  questions: number;
  correct: number;
  score: number;
}
