import React, { useState, useEffect } from 'react';
import { API_ENDPOINTS, apiFetch, ApiError, getUserFriendlyErrorMessage } from '../utils/api';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from './LoadingSpinner';

interface Game {
  id: number;
  category: string;
  total_questions: number;
  correct_answers: number;
  total_score: number;
  percent_correct: number;
  date_played: string;
}

interface StatsSummary {
  overall: {
    totalGames: number;
    totalPoints: number;
    avgPercentCorrect: number;
    highestScore: number;
  };
  byCategory: {
    category: string;
    games_played: number;
    avg_percent: number;
  }[];
  recentGames: {
    id: number;
    category: string;
    score: number;
    percentCorrect: number;
    totalQuestions: number;
    datePlayed: string;
  }[];
  insights: {
    bestGame: {
      id: number;
      category: string;
      score: number;
      percentCorrect: number;
      datePlayed: string;
    } | null;
    mostPlayedCategory: {
      category: string;
      gamesPlayed: number;
      avgPercent: number;
    } | null;
  };
}

interface StatsProps {
  onPlayAgain: () => void;
}

const Stats: React.FC<StatsProps> = ({ onPlayAgain }) => {
  const { showError } = useToast();
  const [games, setGames] = useState<Game[]>([]);
  const [summary, setSummary] = useState<StatsSummary | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError('');
      
      // Fetch games list
      const gamesData = await apiFetch<{ games: Game[] }>(API_ENDPOINTS.statsGames);
      setGames(gamesData.games);

      // Fetch summary statistics
      const summaryData = await apiFetch<StatsSummary>(API_ENDPOINTS.statsSummary);
      setSummary(summaryData);

    } catch (err) {
      const errorMessage = getUserFriendlyErrorMessage(
        err instanceof Error ? err : new Error('Unknown error'),
        'statistics'
      );
      setError(errorMessage);
      showError(errorMessage, 7000);
      console.error('Error fetching stats:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading statistics..." />;
  }

  if (error || !summary) {
    return (
      <div className="max-w-7xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-xl p-8 scale-in">
          <div className="text-center">
            <div className="text-6xl mb-4">📊</div>
            <h2 className="text-2xl font-bold text-gray-800 mb-4">
              {games.length === 0 ? 'No Games Yet' : 'Unable to Load Statistics'}
            </h2>
            <p className="text-gray-600 mb-6">
              {games.length === 0 
                ? 'Play your first game to see your statistics!'
                : error || 'Failed to load statistics'}
            </p>
            <div className="flex gap-4 justify-center flex-wrap">
              {games.length > 0 && (
                <button
                  onClick={fetchStats}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 px-6 rounded-lg font-bold hover:from-blue-700 hover:to-purple-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95"
                >
                  🔄 Retry
                </button>
              )}
              <button
                onClick={onPlayAgain}
                className="bg-gradient-to-r from-green-600 to-teal-600 text-white py-3 px-6 rounded-lg font-bold hover:from-green-700 hover:to-teal-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95"
              >
                🎮 Start Playing
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const filteredGames = selectedCategory === 'all'
    ? games
    : games.filter(game => game.category === selectedCategory);

  const uniqueCategories = Array.from(new Set(games.map(game => game.category)));

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (loading) {
    return <LoadingSpinner message="Loading statistics..." />;
  }

  if (error) {
    return (
      <div className="max-w-6xl mx-auto px-4">
        <div className="bg-gradient-to-r from-red-50 to-red-100 border-2 border-red-400 text-red-700 px-6 py-4 rounded-lg shadow-lg slide-down">
          <div className="flex items-center gap-3">
            <span className="text-2xl">⚠️</span>
            <span className="font-medium">{error}</span>
          </div>
        </div>
      </div>
    );
  }

  if (games.length === 0) {
    return (
      <div className="max-w-2xl mx-auto text-center px-4">
        <div className="bg-white rounded-lg shadow-2xl p-12 scale-in">
          <div className="text-8xl mb-6 animate-bounce">📊</div>
          <h2 className="text-3xl font-bold text-gray-800 mb-4">
            No Games Played Yet
          </h2>
          <p className="text-gray-600 text-lg mb-8">
            Start playing to see your statistics here!
          </p>
          <button
            onClick={onPlayAgain}
            className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 px-8 rounded-lg font-bold text-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95"
          >
            🚀 Start Your First Game
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 fade-in">
      <div className="text-center mb-8 bounce-in">
        <h2 className="text-4xl font-bold text-gray-800 flex items-center justify-center gap-3">
          <span className="text-5xl">📊</span>
          Your Statistics
        </h2>
      </div>

      {/* Summary Cards */}
      {summary && summary.overall && summary.overall.totalGames > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl shadow-lg p-6 border-2 border-blue-200 hover:shadow-xl transition-all duration-300 transform hover:scale-105 scale-in">
            <div className="text-4xl font-bold text-blue-600">{summary.overall.totalGames}</div>
            <div className="text-sm font-semibold text-gray-600 mt-1">Total Games</div>
          </div>
          <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl shadow-lg p-6 border-2 border-green-200 hover:shadow-xl transition-all duration-300 transform hover:scale-105 scale-in" style={{ animationDelay: '0.1s' }}>
            <div className="text-4xl font-bold text-green-600">
              {(summary.overall.avgPercentCorrect ?? 0).toFixed(1)}%
            </div>
            <div className="text-sm font-semibold text-gray-600 mt-1">Average Score</div>
          </div>
          <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl shadow-lg p-6 border-2 border-purple-200 hover:shadow-xl transition-all duration-300 transform hover:scale-105 scale-in" style={{ animationDelay: '0.2s' }}>
            <div className="text-4xl font-bold text-purple-600">
              {(summary.insights.bestGame?.percentCorrect ?? 0).toFixed(1)}%
            </div>
            <div className="text-sm font-semibold text-gray-600 mt-1">Best Performance</div>
          </div>
          <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl shadow-lg p-6 border-2 border-orange-200 hover:shadow-xl transition-all duration-300 transform hover:scale-105 scale-in" style={{ animationDelay: '0.3s' }}>
            <div className="text-4xl font-bold text-orange-600">
              {summary.overall.highestScore ?? 0}
            </div>
            <div className="text-sm font-semibold text-gray-600 mt-1">Highest Score</div>
          </div>
        </div>
      )}

      {/* Category Performance */}
      {summary && summary.byCategory && summary.byCategory.length > 0 && (
        <div className="bg-white rounded-xl shadow-xl p-6 mb-8 border-2 border-gray-100 slide-up">
          <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
            <span className="text-3xl">📈</span>
            Performance by Category
          </h3>
          <div className="space-y-4">
            {summary.byCategory.map((stat, index) => (
              <div key={stat.category} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors duration-200" style={{ animationDelay: `${index * 0.1}s` }}>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-gray-700">{stat.category}</span>
                    <span className="text-sm font-semibold text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                      {stat.games_played} game{stat.games_played !== 1 ? 's' : ''}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden shadow-inner">
                    <div
                      className="bg-gradient-to-r from-blue-500 to-purple-600 h-3 rounded-full transition-all duration-1000"
                      style={{ width: `${stat.avg_percent}%` }}
                    >
                      <div className="h-full w-full bg-white opacity-20 animate-pulse"></div>
                    </div>
                  </div>
                </div>
                <div className="ml-4 text-xl font-bold text-blue-600 w-20 text-right">
                  {(stat.avg_percent ?? 0).toFixed(0)}%
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Game History */}
      <div className="bg-white rounded-xl shadow-xl border-2 border-gray-100 slide-up">
        <div className="p-6 border-b border-gray-200">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <h3 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
              <span className="text-3xl">📜</span>
              Game History
            </h3>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-4 py-2 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-semibold shadow-sm hover:shadow-md transition-all duration-200"
            >
              <option value="all">All Categories</option>
              {uniqueCategories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                  Category
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                  Questions
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                  Correct
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                  Score
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                  Accuracy
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredGames.map((game) => (
                <tr key={game.id} className="hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 transition-all duration-200">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {formatDate(game.date_played)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                    {game.category}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {game.total_questions}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-green-600">
                    {game.correct_answers}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-blue-600">
                    {game.total_score}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-block px-3 py-1 rounded-full text-sm font-bold ${
                      (game.percent_correct ?? 0) >= 80 ? 'bg-green-100 text-green-700' :
                      (game.percent_correct ?? 0) >= 60 ? 'bg-blue-100 text-blue-700' :
                      (game.percent_correct ?? 0) >= 40 ? 'bg-yellow-100 text-yellow-700' :
                      'bg-orange-100 text-orange-700'
                    }`}>
                      {(game.percent_correct ?? 0).toFixed(1)}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredGames.length === 0 && (
          <div className="text-center py-12">
            <div className="text-5xl mb-3">🔍</div>
            <p className="text-gray-500 font-medium">No games found for this category</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Stats;

