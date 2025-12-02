import React, { useState, useEffect } from 'react';
import { Trophy, Target, TrendingUp, Award, Play, RefreshCw, BarChart3 } from 'lucide-react';
import { API_ENDPOINTS, apiFetch, getUserFriendlyErrorMessage } from '../utils/api';
import { useToast } from '../context/ToastContext';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import { cn } from '../lib/utils';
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
      
      const gamesData = await apiFetch<{ games: Game[] }>(API_ENDPOINTS.statsGames);
      setGames(gamesData.games);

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

  if (games.length === 0) {
    return (
      <div className="animate-fade-in flex flex-col items-center justify-center py-20 text-center">
        <div className="h-20 w-20 rounded-2xl bg-primary/10 flex items-center justify-center mb-6">
          <Target className="h-10 w-10 text-primary" />
        </div>
        <h2 className="font-serif text-2xl text-foreground mb-3">
          No Games Played Yet
        </h2>
        <p className="text-muted-foreground max-w-md mb-8">
          Start your first trivia challenge to begin tracking your progress and statistics.
        </p>
        <Button variant="golden" size="lg" onClick={onPlayAgain}>
          <Play className="h-5 w-5" />
          Start Your First Game
        </Button>
      </div>
    );
  }

  if (error || !summary) {
    return (
      <div className="animate-fade-in space-y-8">
        <div className="glass-card p-8 text-center">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-destructive/10 mb-4">
            <BarChart3 className="h-8 w-8 text-destructive" />
          </div>
          <h2 className="font-serif text-2xl text-foreground mb-2">Unable to Load Statistics</h2>
          <p className="text-muted-foreground mb-6">{error || 'Failed to load statistics'}</p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Button variant="golden" size="lg" onClick={fetchStats}>
              <RefreshCw className="h-5 w-5" />
              Retry
            </Button>
            <Button variant="glass" size="lg" onClick={onPlayAgain}>
              <Play className="h-5 w-5" />
              Start Playing
            </Button>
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

  return (
    <div className="animate-fade-in space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="font-serif text-3xl md:text-4xl text-foreground mb-2">
          Your Statistics
        </h1>
        <p className="text-muted-foreground">
          Track your trivia performance over time
        </p>
      </div>

      {/* Summary Cards */}
      {summary && summary.overall && summary.overall.totalGames > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Games Played", value: summary.overall.totalGames, icon: Target, color: "text-primary" },
            { label: "Average Score", value: `${summary.overall.avgPercentCorrect?.toFixed(1)}%`, icon: TrendingUp, color: "text-success" },
            { label: "Best Score", value: `${summary.insights.bestGame?.percentCorrect?.toFixed(1)}%`, icon: Trophy, color: "text-accent" },
            { label: "Total Points", value: summary.overall.totalPoints, icon: Award, color: "text-primary" },
          ].map((stat, index) => (
            <div
              key={stat.label}
              className="stat-card opacity-0 animate-slide-up"
              style={{ animationDelay: `${index * 0.1}s`, animationFillMode: "forwards" }}
            >
              <stat.icon className={cn("h-6 w-6 mx-auto mb-3", stat.color)} />
              <p className={cn("text-2xl md:text-3xl font-serif", stat.color)}>
                {stat.value}
              </p>
              <p className="text-xs text-muted-foreground mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Category Performance */}
      {summary && summary.byCategory && summary.byCategory.length > 0 && (
        <div className="glass-card p-6">
          <h3 className="font-serif text-lg text-foreground mb-4">
            Performance by Category
          </h3>
          <div className="space-y-4">
            {summary.byCategory.map((stat) => {
              const percentage = stat.avg_percent ?? 0;

              return (
                <div key={stat.category} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-foreground">
                      {stat.category}
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-muted-foreground">
                        {stat.games_played} game{stat.games_played !== 1 ? 's' : ''}
                      </span>
                      <span className="text-sm font-semibold text-primary">
                        {percentage.toFixed(0)}%
                      </span>
                    </div>
                  </div>
                  <Progress value={percentage} />
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Recent Games */}
      <div className="glass-card p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
          <h3 className="font-serif text-lg text-foreground">Game History</h3>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-4 py-2 bg-secondary text-secondary-foreground border border-border rounded-lg focus:ring-2 focus:ring-primary font-medium shadow-sm hover:shadow-md transition-all duration-200"
          >
            <option value="all">All Categories</option>
            {uniqueCategories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-3">
          {filteredGames.slice(0, 10).map((game) => (
            <div
              key={game.id}
              className="flex items-center justify-between p-3 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors duration-200"
            >
              <div>
                <p className="font-medium text-foreground">{game.category}</p>
                <p className="text-xs text-muted-foreground">
                  {formatDate(game.date_played)}
                </p>
              </div>
              <div className="text-right">
                <p className={cn(
                  "font-semibold",
                  game.percent_correct >= 80 ? "text-success" : 
                  game.percent_correct >= 60 ? "text-primary" : 
                  "text-muted-foreground"
                )}>
                  {game.percent_correct.toFixed(1)}%
                </p>
                <p className="text-xs text-muted-foreground">
                  {game.correct_answers}/{game.total_questions}
                </p>
              </div>
            </div>
          ))}
        </div>

        {filteredGames.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground font-medium">No games found for this category</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Stats;
