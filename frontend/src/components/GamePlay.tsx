import React, { useState, useEffect } from 'react';
import { RefreshCw, Home, AlertCircle, Trophy, ArrowRight } from 'lucide-react';
import Question from './Question';
import type { QuestionData } from './Question';
import { API_ENDPOINTS, apiFetch, ApiError, getUserFriendlyErrorMessage } from '../utils/api';
import { SessionManager } from '../utils/validation';
import { useGame } from '../context/GameContext';
import { useToast } from '../context/ToastContext';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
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
    if (SessionManager.isSessionExpired()) {
      showWarning('Your session has expired. Redirecting to home...');
      setTimeout(() => {
        window.location.href = '/';
      }, 2000);
      return;
    }
    
    SessionManager.updateSessionTimestamp();
    fetchNextQuestion();
  }, []);

  const fetchNextQuestion = async () => {
    try {
      setLoading(true);
      setError('');
      
      SessionManager.updateSessionTimestamp();
      
      const data = await apiFetch<{
        questionId: number;
        questionNumber: number;
        questionText: string;
        options: { A: string; B: string; C: string; D: string };
        totalQuestions: number;
      }>(API_ENDPOINTS.gameQuestion(gameId));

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
      <div className="animate-fade-in space-y-8">
        <div className="glass-card p-8 text-center">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-destructive/10 mb-4">
            <AlertCircle className="h-8 w-8 text-destructive" />
          </div>
          <h2 className="font-serif text-2xl text-foreground mb-2">Unable to Load Question</h2>
          <p className="text-muted-foreground mb-6">{error}</p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Button variant="golden" size="lg" onClick={fetchNextQuestion}>
              <RefreshCw className="h-5 w-5" />
              Retry
            </Button>
            <Button variant="glass" size="lg" onClick={() => {
              SessionManager.clearSession();
              window.location.href = '/';
            }}>
              <Home className="h-5 w-5" />
              Go Home
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (!currentQuestion) {
    return null;
  }

  return (
    <>
      {/* Category Badge */}
      <div className="text-center mb-6">
        <Badge variant="default" className="inline-flex items-center gap-2 px-4 py-1.5 text-sm">
          {category}
        </Badge>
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
        <div className="mt-6 text-center">
          <Button variant="golden" size="lg" className="w-full" onClick={handleNextQuestion}>
            {questionNumber >= totalQuestions ? (
              <>
                <Trophy className="h-5 w-5" />
                View Results
              </>
            ) : (
              <>
                Next Question
                <ArrowRight className="h-5 w-5" />
              </>
            )}
          </Button>
        </div>
      )}
    </>
  );
};

export default GamePlay;
