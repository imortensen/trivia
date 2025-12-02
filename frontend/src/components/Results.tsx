import React, { useEffect, useState } from 'react';
import { API_ENDPOINTS, apiFetch, ApiError, getUserFriendlyErrorMessage } from '../utils/api';
import { SessionManager } from '../utils/validation';
import { useToast } from '../context/ToastContext';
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
  const { showError, showSuccess } = useToast();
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
      
      // Clear session after game ends
      SessionManager.clearSession();
      
      // Show celebration for good scores
      if (data.percentCorrect >= 70) {
        setShowCelebration(true);
        showSuccess(`🎉 Great job! You scored ${data.percentCorrect}%!`, 5000);
        setTimeout(() => setShowCelebration(false), 5000);
      } else if (data.percentCorrect >= 50) {
        showSuccess(`Good effort! You scored ${data.percentCorrect}%`, 3000);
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
      <div className="max-w-2xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-xl p-8 scale-in">
          <div className="text-center">
            <div className="text-6xl mb-4">⚠️</div>
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Unable to Load Results</h2>
            <p className="text-gray-600 mb-6">{error || 'Failed to load results'}</p>
            <div className="flex gap-4 justify-center flex-wrap">
              <button
                onClick={fetchResults}
                className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 px-6 rounded-lg font-bold hover:from-blue-700 hover:to-purple-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95"
              >
                🔄 Retry
              </button>
              <button
                onClick={onPlayAgain}
                className="bg-gray-200 text-gray-800 py-3 px-6 rounded-lg font-bold hover:bg-gray-300 transition-all duration-300 shadow-lg"
              >
                🎮 New Game
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const getPerformanceMessage = (percent: number) => {
    if (percent === 100) return '🏆 Perfect Score!';
    if (percent >= 80) return '🌟 Excellent Work!';
    if (percent >= 60) return '👍 Good Job!';
    if (percent >= 40) return '📚 Keep Practicing!';
    return '💪 Try Again!';
  };

  const getPerformanceColor = (percent: number) => {
    if (percent >= 80) return 'text-green-600';
    if (percent >= 60) return 'text-blue-600';
    if (percent >= 40) return 'text-yellow-600';
    return 'text-orange-600';
  };

  const getPerformanceGradient = (percent: number) => {
    if (percent >= 80) return 'from-green-50 to-green-100 border-green-300';
    if (percent >= 60) return 'from-blue-50 to-blue-100 border-blue-300';
    if (percent >= 40) return 'from-yellow-50 to-yellow-100 border-yellow-300';
    return 'from-orange-50 to-orange-100 border-orange-300';
  };

  return (
    <>
      <Confetti active={showCelebration} duration={5000} />
      
      <div className="max-w-2xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-2xl p-6 sm:p-8 scale-in">
          {/* Header */}
          <div className="text-center mb-8 bounce-in">
            <div className="text-6xl mb-4">
              {results.percentCorrect >= 80 ? '🎉' : results.percentCorrect >= 60 ? '😊' : '📝'}
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-2">
              Game Complete!
            </h2>
            <p className="text-gray-600 text-lg">Category: <span className="font-semibold text-blue-600">{results.category}</span></p>
          </div>

          {/* Score Display */}
          <div className="text-center mb-8">
            <div className={`inline-block bg-gradient-to-br ${getPerformanceGradient(results.percentCorrect)} border-2 rounded-2xl p-8 mb-6 shadow-lg celebration-pulse`}>
              <div className="text-6xl sm:text-7xl font-bold text-gray-800 mb-2">
                {results.correctAnswers}<span className="text-4xl text-gray-500">/{results.totalQuestions}</span>
              </div>
              <div className="text-xl text-gray-600 font-semibold">Correct Answers</div>
            </div>

            <div className={`text-4xl sm:text-5xl font-bold mb-3 ${getPerformanceColor(results.percentCorrect)} bounce-in`}>
              {results.percentCorrect.toFixed(1)}%
            </div>
            <div className="text-xl sm:text-2xl font-semibold text-gray-700">
              {getPerformanceMessage(results.percentCorrect)}
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-6 text-center shadow-md hover:shadow-lg transition-shadow duration-300 border-2 border-purple-200">
              <div className="text-3xl sm:text-4xl font-bold text-purple-600">
                {results.finalScore}
              </div>
              <div className="text-sm font-semibold text-gray-600 mt-1">Total Points</div>
            </div>
            <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-6 text-center shadow-md hover:shadow-lg transition-shadow duration-300 border-2 border-gray-200">
              <div className="text-3xl sm:text-4xl font-bold text-gray-600">
                {results.totalQuestions - results.correctAnswers}
              </div>
              <div className="text-sm font-semibold text-gray-600 mt-1">Incorrect</div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 slide-up">
          <button
            onClick={onPlayAgain}
            className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 px-6 rounded-lg font-bold text-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95"
          >
            ➕ Play Again
          </button>
            <button
              onClick={onViewStats}
              className="flex-1 bg-gradient-to-r from-gray-200 to-gray-300 text-gray-800 py-4 px-6 rounded-lg font-bold text-lg hover:from-gray-300 hover:to-gray-400 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95"
            >
              📊 View All Stats
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default Results;

