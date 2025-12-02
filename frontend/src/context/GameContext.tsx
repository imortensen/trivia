import { createContext, useContext, useState, useCallback } from 'react';
import type { ReactNode } from 'react';

/**
 * Game state types
 */
export type View = 'setup' | 'game' | 'results' | 'stats';

export interface GameState {
  gameId: string | null;
  category: string | null;
  totalQuestions: number;
  currentScore: number;
  questionsAnswered: number;
}

export interface GameContextType {
  // View management
  currentView: View;
  setCurrentView: (view: View) => void;
  navigateToSetup: () => void;
  navigateToStats: () => void;
  
  // Game state
  gameState: GameState;
  startGame: (gameId: string, category: string, totalQuestions: number) => void;
  updateScore: (score: number) => void;
  incrementQuestionsAnswered: () => void;
  endGame: () => void;
  resetGame: () => void;
  
  // Loading and error states
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  error: string | null;
  setError: (error: string | null) => void;
  clearError: () => void;
  
  // Computed properties
  isInGame: boolean;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

/**
 * Initial game state
 */
const initialGameState: GameState = {
  gameId: null,
  category: null,
  totalQuestions: 0,
  currentScore: 0,
  questionsAnswered: 0,
};

/**
 * Game Context Provider
 */
export const GameProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentView, setCurrentView] = useState<View>('setup');
  const [gameState, setGameState] = useState<GameState>(initialGameState);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // View navigation
  const navigateToSetup = useCallback(() => {
    setCurrentView('setup');
    setGameState(initialGameState);
  }, []);

  const navigateToStats = useCallback(() => {
    setCurrentView('stats');
  }, []);

  // Game state management
  const startGame = useCallback((gameId: string, category: string, totalQuestions: number) => {
    setGameState({
      gameId,
      category,
      totalQuestions,
      currentScore: 0,
      questionsAnswered: 0,
    });
    setCurrentView('game');
    setError(null);
  }, []);

  const updateScore = useCallback((score: number) => {
    setGameState((prev) => ({
      ...prev,
      currentScore: score,
    }));
  }, []);

  const incrementQuestionsAnswered = useCallback(() => {
    setGameState((prev) => ({
      ...prev,
      questionsAnswered: prev.questionsAnswered + 1,
    }));
  }, []);

  const endGame = useCallback(() => {
    setCurrentView('results');
  }, []);

  const resetGame = useCallback(() => {
    setGameState(initialGameState);
    setCurrentView('setup');
    setError(null);
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Computed properties
  const isInGame = currentView === 'game';

  const value: GameContextType = {
    currentView,
    setCurrentView,
    navigateToSetup,
    navigateToStats,
    gameState,
    startGame,
    updateScore,
    incrementQuestionsAnswered,
    endGame,
    resetGame,
    isLoading,
    setIsLoading,
    error,
    setError,
    clearError,
    isInGame,
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
};

/**
 * Custom hook to use Game Context
 */
export const useGame = (): GameContextType => {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
};


