import React, { useEffect, useState } from 'react';
import { Trophy, Target, RotateCcw, BarChart3, RefreshCw, Play } from 'lucide-react';
import { API_ENDPOINTS, apiFetch, getUserFriendlyErrorMessage } from '../utils/api';
import { SessionManager } from '../utils/validation';
import { useToast } from '../context/ToastContext';
import { Button } from './ui/button';
import { cn } from '../lib/utils';
import LoadingSpinner from './LoadingSpinner';
import Confetti from './Confetti';

interface GameResult {
  gameId: string;
  category: string;
  totalQuestions: number;
  correctAnswers: number;
  finalScore: number;
  percentCorrect: number;
  datePlayed: string;
}

interface ResultsProps {
  gameId: string;
  onPlayAgain: () => void;
  onViewStats: () => void;
}

const Results: React.FC<ResultsProps> = ({ gameId, onPlayAgain, onViewStats }) => {
  const { showError } = useToast();
  const [results, setResults] = useState<GameResult | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [showCelebration, setShowCelebration] = useState(false);

  useEffect(() => {
    fetchResults();
  }, [gameId]);

  const fetchResults = async () => {
    try {
      setLoading(true);
      setError('');
      
      const data = await apiFetch<GameResult>(API_ENDPOINTS.gameEnd(gameId), {
        method: 'POST',
      });
      setResults(data);
      
      SessionManager.clearSession();
      
      if (data.percentCorrect >= 90) {
        setShowCelebration(true);
        setTimeout(() => setShowCelebration(false), 3000);
      }
    } catch (err) {
      const errorMessage = getUserFriendlyErrorMessage(
        err instanceof Error ? err : new Error('Unknown error'),
        'results'
      );
      setError(errorMessage);
      showError(errorMessage, 7000);
      console.error('Error fetching results:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Calculating results..." />;
  }

  if (error || !results) {
    return (
      <div className="animate-fade-in space-y-8">
        <div className="glass-card p-8 text-center">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-destructive/10 mb-4">
            <Trophy className="h-8 w-8 text-destructive" />
          </div>
          <h2 className="font-serif text-2xl text-foreground mb-2">Unable to Load Results</h2>
          <p className="text-muted-foreground mb-6">{error || 'Failed to load results'}</p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Button variant="golden" size="lg" onClick={fetchResults}>
              <RefreshCw className="h-5 w-5" />
              Retry
            </Button>
            <Button variant="glass" size="lg" onClick={onPlayAgain}>
              <Play className="h-5 w-5" />
              New Game
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const getMessage = () => {
    if (results.percentCorrect === 100) return "Perfect Score!";
    if (results.percentCorrect >= 80) return "Outstanding!";
    if (results.percentCorrect >= 60) return "Well Done!";
    if (results.percentCorrect >= 40) return "Good Effort!";
    return "Keep Practicing!";
  };

  const getScoreColor = () => {
    if (results.percentCorrect >= 80) return "text-success";
    if (results.percentCorrect >= 60) return "text-primary";
    if (results.percentCorrect >= 40) return "text-accent";
    return "text-destructive";
  };

  return (
    <>
      <Confetti active={showCelebration} duration={3000} />
      
      <div className="animate-fade-in space-y-8">
        {/* Header */}
        <div className="text-center">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 mb-4">
            <Trophy className={cn("h-8 w-8", getScoreColor())} />
          </div>
          <h1 className="font-serif text-3xl md:text-4xl text-foreground mb-2">
            Challenge Complete!
          </h1>
          <p className="text-muted-foreground">{results.category}</p>
        </div>

        {/* Score Display */}
        <div className="glass-card p-8 text-center">
          <div className="space-y-4">
            <div className={cn("text-6xl md:text-7xl font-serif", getScoreColor())}>
              {Math.round(results.percentCorrect)}%
            </div>
            <div className="flex items-center justify-center gap-2 text-muted-foreground">
              <Target className="h-5 w-5" />
              <span className="text-lg">
                {results.correctAnswers} of {results.totalQuestions} correct
              </span>
            </div>
            <p className={cn("text-xl font-semibold", getScoreColor())}>
              {getMessage()}
            </p>
          </div>
        </div>

        {/* Stats Summary */}
        <div className="grid grid-cols-2 gap-4">
          <div className="stat-card">
            <p className="text-3xl font-serif text-primary">{results.finalScore}</p>
            <p className="text-sm text-muted-foreground mt-1">Points Earned</p>
          </div>
          <div className="stat-card">
            <p className="text-3xl font-serif text-muted-foreground">
              {results.totalQuestions - results.correctAnswers}
            </p>
            <p className="text-sm text-muted-foreground mt-1">Missed</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Button variant="golden" size="lg" className="flex-1" onClick={onPlayAgain}>
            <RotateCcw className="h-5 w-5" />
            Play Again
          </Button>
          <Button variant="glass" size="lg" className="flex-1" onClick={onViewStats}>
            <BarChart3 className="h-5 w-5" />
            View Stats
          </Button>
        </div>
      </div>
    </>
  );
};

export default Results;
