import { useEffect, useState } from "react";
import { Trophy, Target, RotateCcw, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ResultsScreenProps {
  score: number;
  totalQuestions: number;
  category: string;
  onPlayAgain: () => void;
  onViewStats: () => void;
}

export function ResultsScreen({
  score,
  totalQuestions,
  category,
  onPlayAgain,
  onViewStats,
}: ResultsScreenProps) {
  const [showConfetti, setShowConfetti] = useState(false);
  const percentage = Math.round((score / totalQuestions) * 100);

  useEffect(() => {
    if (percentage >= 70) {
      setShowConfetti(true);
      const timer = setTimeout(() => setShowConfetti(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [percentage]);

  const getMessage = () => {
    if (percentage === 100) return "Perfect Score!";
    if (percentage >= 80) return "Outstanding!";
    if (percentage >= 60) return "Well Done!";
    if (percentage >= 40) return "Good Effort!";
    return "Keep Practicing!";
  };

  const getScoreColor = () => {
    if (percentage >= 80) return "text-success";
    if (percentage >= 60) return "text-primary";
    if (percentage >= 40) return "text-accent";
    return "text-destructive";
  };

  return (
    <div className="animate-fade-in space-y-8">
      {/* Confetti */}
      {showConfetti && (
        <div className="fixed inset-0 pointer-events-none z-50">
          {Array.from({ length: 50 }).map((_, i) => (
            <div
              key={i}
              className="confetti rounded-sm"
              style={{
                left: `${Math.random() * 100}%`,
                backgroundColor: ["#F59E0B", "#10B981", "#6366F1", "#EC4899", "#8B5CF6"][
                  Math.floor(Math.random() * 5)
                ],
                animationDelay: `${Math.random() * 0.5}s`,
                animationDuration: `${2 + Math.random() * 2}s`,
              }}
            />
          ))}
        </div>
      )}

      {/* Header */}
      <div className="text-center">
        <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 mb-4">
          <Trophy className={cn("h-8 w-8", getScoreColor())} />
        </div>
        <h1 className="font-serif text-3xl md:text-4xl text-foreground mb-2">
          Challenge Complete!
        </h1>
        <p className="text-muted-foreground">{category}</p>
      </div>

      {/* Score Display */}
      <div className="glass-card p-8 text-center">
        <div className="space-y-4">
          <div className={cn("text-6xl md:text-7xl font-serif", getScoreColor())}>
            {percentage}%
          </div>
          <div className="flex items-center justify-center gap-2 text-muted-foreground">
            <Target className="h-5 w-5" />
            <span className="text-lg">
              {score} of {totalQuestions} correct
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
          <p className="text-3xl font-serif text-primary">{score * 10}</p>
          <p className="text-sm text-muted-foreground mt-1">Points Earned</p>
        </div>
        <div className="stat-card">
          <p className="text-3xl font-serif text-muted-foreground">
            {totalQuestions - score}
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
  );
}
