import { useState, useEffect } from "react";
import { Check, X, ArrowRight, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Question } from "@/types/trivia";
import { cn } from "@/lib/utils";

interface QuestionCardProps {
  question: Question;
  questionNumber: number;
  totalQuestions: number;
  score: number;
  selectedAnswer: number | null;
  hasSubmitted: boolean;
  onSelectAnswer: (index: number) => void;
  onSubmit: () => void;
  onNext: () => void;
  isLastQuestion: boolean;
}

const answerLabels = ["A", "B", "C", "D"];

export function QuestionCard({
  question,
  questionNumber,
  totalQuestions,
  score,
  selectedAnswer,
  hasSubmitted,
  onSelectAnswer,
  onSubmit,
  onNext,
  isLastQuestion,
}: QuestionCardProps) {
  const [showConfetti, setShowConfetti] = useState(false);
  const isCorrect = hasSubmitted && selectedAnswer === question.correctAnswer;

  useEffect(() => {
    if (isCorrect) {
      setShowConfetti(true);
      const timer = setTimeout(() => setShowConfetti(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [isCorrect]);

  const progress = ((questionNumber) / totalQuestions) * 100;

  return (
    <div className="animate-fade-in space-y-6">
      {/* Confetti */}
      {showConfetti && (
        <div className="fixed inset-0 pointer-events-none z-50">
          {Array.from({ length: 30 }).map((_, i) => (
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

      {/* Header Stats */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span className="font-medium">Question {questionNumber}</span>
          <span>/</span>
          <span>{totalQuestions}</span>
        </div>
        <div className="flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5">
          <span className="text-sm font-medium text-primary">Score: {score}</span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="progress-bar">
        <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
      </div>

      {/* Question */}
      <div className="glass-card p-6 md:p-8">
        <h2 className="font-serif text-xl md:text-2xl text-foreground leading-relaxed">
          {question.text}
        </h2>
      </div>

      {/* Answer Options */}
      <div className="grid gap-3">
        {question.options.map((option, index) => {
          const isSelected = selectedAnswer === index;
          const isCorrectAnswer = index === question.correctAnswer;
          const showAsCorrect = hasSubmitted && isCorrectAnswer;
          const showAsIncorrect = hasSubmitted && isSelected && !isCorrectAnswer;

          return (
            <button
              key={index}
              onClick={() => !hasSubmitted && onSelectAnswer(index)}
              disabled={hasSubmitted}
              className={cn(
                "answer-card flex items-center gap-4 text-left opacity-0 animate-slide-up",
                isSelected && !hasSubmitted && "selected",
                showAsCorrect && "correct",
                showAsIncorrect && "incorrect",
                hasSubmitted && !isSelected && !isCorrectAnswer && "disabled"
              )}
              style={{ animationDelay: `${index * 0.1}s`, animationFillMode: "forwards" }}
            >
              {/* Letter Badge */}
              <div
                className={cn(
                  "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg font-semibold transition-all duration-300",
                  showAsCorrect && "bg-success text-success-foreground",
                  showAsIncorrect && "bg-destructive text-destructive-foreground",
                  isSelected && !hasSubmitted && "bg-primary text-primary-foreground",
                  !isSelected && !hasSubmitted && "bg-secondary text-secondary-foreground"
                )}
              >
                {showAsCorrect ? (
                  <Check className="h-5 w-5" />
                ) : showAsIncorrect ? (
                  <X className="h-5 w-5" />
                ) : (
                  answerLabels[index]
                )}
              </div>

              {/* Answer Text */}
              <span
                className={cn(
                  "flex-1 font-medium transition-colors duration-300",
                  showAsCorrect && "text-success",
                  showAsIncorrect && "text-destructive",
                  isSelected && !hasSubmitted && "text-primary"
                )}
              >
                {option}
              </span>
            </button>
          );
        })}
      </div>

      {/* Feedback Message */}
      {hasSubmitted && (
        <div
          className={cn(
            "glass-card p-4 text-center animate-scale-in",
            isCorrect ? "border-success/50 bg-success/5" : "border-destructive/50 bg-destructive/5"
          )}
        >
          <p
            className={cn(
              "font-semibold",
              isCorrect ? "text-success" : "text-destructive"
            )}
          >
            {isCorrect ? "Excellent! That's correct." : "Not quite right."}
          </p>
          {!isCorrect && (
            <p className="text-sm text-muted-foreground mt-1">
              The correct answer was: {question.options[question.correctAnswer]}
            </p>
          )}
        </div>
      )}

      {/* Action Buttons */}
      {!hasSubmitted ? (
        <Button
          variant="golden"
          size="lg"
          className="w-full"
          onClick={onSubmit}
          disabled={selectedAnswer === null}
        >
          Submit Answer
        </Button>
      ) : (
        <Button variant="golden" size="lg" className="w-full" onClick={onNext}>
          {isLastQuestion ? (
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
      )}
    </div>
  );
}
