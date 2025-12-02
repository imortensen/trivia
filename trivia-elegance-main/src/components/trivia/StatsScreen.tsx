import { Trophy, Target, TrendingUp, Award, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GameStats } from "@/types/trivia";
import { categories } from "@/data/categories";
import { cn } from "@/lib/utils";

interface StatsScreenProps {
  stats: GameStats;
  onStartGame: () => void;
}

export function StatsScreen({ stats, onStartGame }: StatsScreenProps) {
  if (stats.totalGames === 0) {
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
        <Button variant="golden" size="lg" onClick={onStartGame}>
          <Play className="h-5 w-5" />
          Start Your First Game
        </Button>
      </div>
    );
  }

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
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Games Played", value: stats.totalGames, icon: Target, color: "text-primary" },
          { label: "Average Score", value: `${stats.averageScore}%`, icon: TrendingUp, color: "text-success" },
          { label: "Best Score", value: `${stats.bestScore}%`, icon: Trophy, color: "text-accent" },
          { label: "Total Correct", value: stats.totalCorrect, icon: Award, color: "text-primary" },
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

      {/* Category Performance */}
      <div className="glass-card p-6">
        <h3 className="font-serif text-lg text-foreground mb-4">
          Performance by Category
        </h3>
        <div className="space-y-4">
          {categories.map((category) => {
            const catStats = stats.categoryStats[category.id];
            if (!catStats || catStats.games === 0) return null;

            const percentage = Math.round((catStats.correct / catStats.total) * 100);

            return (
              <div key={category.id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-foreground">
                    {category.name}
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-muted-foreground">
                      {catStats.games} games
                    </span>
                    <span className="text-sm font-semibold text-primary">
                      {percentage}%
                    </span>
                  </div>
                </div>
                <div className="progress-bar">
                  <div
                    className="progress-bar-fill"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Games */}
      <div className="glass-card p-6">
        <h3 className="font-serif text-lg text-foreground mb-4">Recent Games</h3>
        <div className="space-y-3">
          {stats.history.slice(0, 5).map((game) => (
            <div
              key={game.id}
              className="flex items-center justify-between p-3 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors duration-200"
            >
              <div>
                <p className="font-medium text-foreground">{game.category}</p>
                <p className="text-xs text-muted-foreground">
                  {new Date(game.date).toLocaleDateString()}
                </p>
              </div>
              <div className="text-right">
                <p className={cn(
                  "font-semibold",
                  game.score >= 80 ? "text-success" : game.score >= 60 ? "text-primary" : "text-muted-foreground"
                )}>
                  {game.score}%
                </p>
                <p className="text-xs text-muted-foreground">
                  {game.correct}/{game.questions}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
