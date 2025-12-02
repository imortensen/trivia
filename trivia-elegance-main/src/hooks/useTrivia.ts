import { useState, useCallback } from "react";
import { GameState, GameStats, Category, Question } from "@/types/trivia";
import { mockQuestions } from "@/data/categories";

const initialGameState: GameState = {
  status: "setup",
  category: null,
  questionCount: 5,
  questions: [],
  currentQuestionIndex: 0,
  selectedAnswer: null,
  hasSubmitted: false,
  score: 0,
  answers: [],
};

const getInitialStats = (): GameStats => {
  const stored = localStorage.getItem("triviaStats");
  if (stored) {
    return JSON.parse(stored);
  }
  return {
    totalGames: 0,
    totalQuestions: 0,
    totalCorrect: 0,
    averageScore: 0,
    bestScore: 0,
    categoryStats: {},
    history: [],
  };
};

export function useTrivia() {
  const [gameState, setGameState] = useState<GameState>(initialGameState);
  const [stats, setStats] = useState<GameStats>(getInitialStats);

  const startGame = useCallback((category: Category, questionCount: number) => {
    setGameState((prev) => ({
      ...prev,
      status: "loading",
      category,
      questionCount,
    }));

    // Simulate loading
    setTimeout(() => {
      const categoryQuestions = mockQuestions[category.id as keyof typeof mockQuestions] || [];
      const shuffled = [...categoryQuestions].sort(() => Math.random() - 0.5);
      const selected = shuffled.slice(0, Math.min(questionCount, shuffled.length));

      setGameState((prev) => ({
        ...prev,
        status: "playing",
        questions: selected,
        currentQuestionIndex: 0,
        selectedAnswer: null,
        hasSubmitted: false,
        score: 0,
        answers: [],
      }));
    }, 1500);
  }, []);

  const selectAnswer = useCallback((answerIndex: number) => {
    setGameState((prev) => {
      if (prev.hasSubmitted) return prev;
      return { ...prev, selectedAnswer: answerIndex };
    });
  }, []);

  const submitAnswer = useCallback(() => {
    setGameState((prev) => {
      if (prev.selectedAnswer === null || prev.hasSubmitted) return prev;

      const currentQuestion = prev.questions[prev.currentQuestionIndex];
      const isCorrect = prev.selectedAnswer === currentQuestion.correctAnswer;

      return {
        ...prev,
        hasSubmitted: true,
        score: isCorrect ? prev.score + 1 : prev.score,
        answers: [
          ...prev.answers,
          {
            questionId: currentQuestion.id,
            selected: prev.selectedAnswer,
            correct: isCorrect,
          },
        ],
      };
    });
  }, []);

  const nextQuestion = useCallback(() => {
    setGameState((prev) => {
      const isLastQuestion = prev.currentQuestionIndex >= prev.questions.length - 1;

      if (isLastQuestion) {
        // Save stats
        const newHistory = {
          id: Date.now().toString(),
          date: new Date().toISOString(),
          category: prev.category?.name || "",
          questions: prev.questions.length,
          correct: prev.score,
          score: Math.round((prev.score / prev.questions.length) * 100),
        };

        const categoryId = prev.category?.id || "";
        const newCategoryStats = { ...stats.categoryStats };
        if (!newCategoryStats[categoryId]) {
          newCategoryStats[categoryId] = { games: 0, correct: 0, total: 0 };
        }
        newCategoryStats[categoryId].games += 1;
        newCategoryStats[categoryId].correct += prev.score;
        newCategoryStats[categoryId].total += prev.questions.length;

        const totalCorrect = stats.totalCorrect + prev.score;
        const totalQuestions = stats.totalQuestions + prev.questions.length;
        const newStats: GameStats = {
          totalGames: stats.totalGames + 1,
          totalQuestions,
          totalCorrect,
          averageScore: Math.round((totalCorrect / totalQuestions) * 100),
          bestScore: Math.max(stats.bestScore, newHistory.score),
          categoryStats: newCategoryStats,
          history: [newHistory, ...stats.history],
        };

        localStorage.setItem("triviaStats", JSON.stringify(newStats));
        setStats(newStats);

        return { ...prev, status: "results" };
      }

      return {
        ...prev,
        currentQuestionIndex: prev.currentQuestionIndex + 1,
        selectedAnswer: null,
        hasSubmitted: false,
      };
    });
  }, [stats]);

  const resetGame = useCallback(() => {
    setGameState(initialGameState);
  }, []);

  const getCurrentQuestion = useCallback((): Question | null => {
    if (gameState.questions.length === 0) return null;
    return gameState.questions[gameState.currentQuestionIndex];
  }, [gameState.questions, gameState.currentQuestionIndex]);

  return {
    gameState,
    stats,
    startGame,
    selectAnswer,
    submitAnswer,
    nextQuestion,
    resetGame,
    getCurrentQuestion,
  };
}
