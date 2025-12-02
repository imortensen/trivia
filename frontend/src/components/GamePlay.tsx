import React, { useState, useEffect } from 'react';
import Question from './Question';
import type { QuestionData } from './Question';
import { API_ENDPOINTS, apiFetch, ApiError, getUserFriendlyErrorMessage } from '../utils/api';
import { SessionManager } from '../utils/validation';
import { useGame } from '../context/GameContext';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from './LoadingSpinner';

interface GamePlayProps {
  gameId: string;
  category: string;
  totalQuestions: number;
  onGameEnd: () => void;
}

const GamePlay: React.FC<GamePlayProps> = ({
  gameId,
  category,
  totalQuestions,
  onGameEnd,
}) => {
  const { updateScore, incrementQuestionsAnswered } = useGame();
  const { showError, showWarning } = useToast();
  const [currentQuestion, setCurrentQuestion] = useState<QuestionData | null>(null);
  const [questionNumber, setQuestionNumber] = useState<number>(1);
  const [currentScore, setCurrentScore] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [showFeedback, setShowFeedback] = useState<boolean>(false);
  const [userAnswer, setUserAnswer] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

  useEffect(() => {
    // Check session validity
    if (SessionManager.isSessionExpired()) {
      showWarning('Your session has expired. Redirecting to home...');
      setTimeout(() => {
        window.location.href = '/';
      }, 2000);
      return;
    }
    
    // Update session timestamp
    SessionManager.updateSessionTimestamp();
    
    fetchNextQuestion();
  }, []);

  const fetchNextQuestion = async () => {
    try {
      setLoading(true);
      setError('');
      
      // Update session timestamp
      SessionManager.updateSessionTimestamp();
      
      const data = await apiFetch<{
        questionId: number;
        questionNumber: number;
        questionText: string;
        options: { A: string; B: string; C: string; D: string };
        totalQuestions: number;
      }>(API_ENDPOINTS.gameQuestion(gameId));

      // Convert options object to array with letters
      const optionsArray = [
        { letter: 'A', text: data.options.A },
        { letter: 'B', text: data.options.B },
        { letter: 'C', text: data.options.C },
        { letter: 'D', text: data.options.D },
      ];

      setCurrentQuestion({
        id: data.questionId.toString(),
        question: data.questionText,
        options: optionsArray,
      });
      setShowFeedback(false);
      setUserAnswer(null);
      setIsCorrect(null);
    } catch (err) {
      const errorMessage = getUserFriendlyErrorMessage(
        err instanceof Error ? err : new Error('Unknown error'),
        'question'
      );
      
      // Check if it's a session error (404 could mean game not found)
      if (err instanceof ApiError && err.statusCode === 404) {
        showError('Game session not found. Starting a new game...');
        SessionManager.clearSession();
        setTimeout(() => {
          window.location.href = '/';
        }, 2000);
        return;
      }
      
      setError(errorMessage);
      showError(errorMessage, 7000);
      console.error('Error fetching question:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = async (answerLetter: string) => {
    if (!currentQuestion) return;

    try {
      setUserAnswer(answerLetter);
      
      // Update session timestamp
      SessionManager.updateSessionTimestamp();
      
      const data = await apiFetch<{
        isCorrect: boolean;
        correctAnswer: string;
        currentScore: number;
      }>(API_ENDPOINTS.gameAnswer, {
        method: 'POST',
        body: JSON.stringify({
          questionId: parseInt(currentQuestion.id),
          answer: answerLetter,
        }),
      });

      setIsCorrect(data.isCorrect);
      setCurrentScore(data.currentScore);
      updateScore(data.currentScore);
      incrementQuestionsAnswered();
      setShowFeedback(true);
      
      // Update question with correct answer for feedback
      setCurrentQuestion({
        ...currentQuestion,
        correctAnswer: data.correctAnswer,
      });

    } catch (err) {
      const errorMessage = getUserFriendlyErrorMessage(
        err instanceof Error ? err : new Error('Unknown error'),
        'answer submission'
      );
      setError(errorMessage);
      showError(errorMessage, 7000);
      console.error('Error submitting answer:', err);
    }
  };

  const handleNextQuestion = () => {
    if (questionNumber >= totalQuestions) {
      // Game is complete
      onGameEnd();
    } else {
      setQuestionNumber(questionNumber + 1);
      fetchNextQuestion();
    }
  };

  if (loading && !currentQuestion) {
    return <LoadingSpinner message="Loading question..." />;
  }

  if (error && !currentQuestion) {
    return (
      <div className="max-w-2xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-xl p-8 scale-in">
          <div className="text-center">
            <div className="text-6xl mb-4">⚠️</div>
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Unable to Load Question</h2>
            <p className="text-gray-600 mb-6">{error}</p>
            <div className="flex gap-4 justify-center flex-wrap">
              <button
                onClick={fetchNextQuestion}
                className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 px-6 rounded-lg font-bold hover:from-blue-700 hover:to-purple-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95"
              >
                🔄 Retry
              </button>
              <button
                onClick={() => {
                  SessionManager.clearSession();
                  window.location.href = '/';
                }}
                className="bg-gray-200 text-gray-800 py-3 px-6 rounded-lg font-bold hover:bg-gray-300 transition-all duration-300 shadow-lg"
              >
                🏠 Go Home
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!currentQuestion) {
    return null;
  }

  return (
    <div className="max-w-3xl mx-auto px-4">
      <div className="mb-6 text-center bounce-in">
        <div className="inline-block bg-white rounded-full shadow-lg px-6 py-3">
          <h3 className="text-lg sm:text-xl font-bold text-gray-800 flex items-center gap-2">
            <span className="text-2xl">📖</span>
            Category: <span className="text-blue-600">{category}</span>
          </h3>
        </div>
      </div>

      <Question
        question={currentQuestion}
        questionNumber={questionNumber}
        totalQuestions={totalQuestions}
        currentScore={currentScore}
        onAnswer={handleAnswer}
        showFeedback={showFeedback}
        userAnswer={userAnswer}
        isCorrect={isCorrect}
      />

      {showFeedback && (
        <div className="mt-6 text-center slide-up">
          <button
            onClick={handleNextQuestion}
            className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 px-8 rounded-lg font-bold text-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95"
          >
            {questionNumber >= totalQuestions ? '🏆 View Results' : '➡️ Next Question'}
          </button>
        </div>
      )}
    </div>
  );
};

export default GamePlay;

