import React, { useState, useEffect, useRef } from 'react';
import { Check, X } from 'lucide-react';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import { cn } from '../lib/utils';
import { handleArrowNavigation, announceToScreenReader } from '../utils/keyboard';

export interface QuestionData {
  id: string;
  question: string;
  options: { letter: string; text: string }[];
  correctAnswer?: string;
}

interface QuestionProps {
  question: QuestionData;
  questionNumber: number;
  totalQuestions: number;
  currentScore: number;
  onAnswer: (answerLetter: string) => void;
  showFeedback: boolean;
  userAnswer?: string | null;
  isCorrect: boolean | null;
}

const answerLabels = ["A", "B", "C", "D"];

const Question: React.FC<QuestionProps> = ({
  question,
  questionNumber,
  totalQuestions,
  currentScore,
  onAnswer,
  showFeedback,
  isCorrect,
}) => {
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [focusedIndex, setFocusedIndex] = useState<number>(0);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    setSelectedAnswer(null);
    setFocusedIndex(0);
    
    announceToScreenReader(
      `Question ${questionNumber} of ${totalQuestions}: ${question.question}`,
      'polite'
    );
  }, [question.id, questionNumber, totalQuestions, question.question]);

  useEffect(() => {
    if (showFeedback && isCorrect) {
      announceToScreenReader('Correct! Well done!', 'assertive');
    } else if (showFeedback && isCorrect === false) {
      announceToScreenReader(
        `Incorrect. The correct answer was ${question.correctAnswer}`,
        'assertive'
      );
    }
  }, [showFeedback, isCorrect, question.correctAnswer]);

  const handleAnswerClick = (answerLetter: string, index: number) => {
    if (showFeedback) return;
    setSelectedAnswer(answerLetter);
    setFocusedIndex(index);
    announceToScreenReader(`Selected answer ${answerLetter}`, 'polite');
  };

  const handleSubmit = () => {
    if (selectedAnswer) {
      announceToScreenReader('Submitting answer', 'polite');
      onAnswer(selectedAnswer);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent, optionLetter: string, index: number) => {
    if (showFeedback) return;

    handleArrowNavigation(
      e,
      focusedIndex,
      question.options.length,
      (newIndex) => {
        setFocusedIndex(newIndex);
        optionRefs.current[newIndex]?.focus();
      },
      true
    );

    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleAnswerClick(optionLetter, index);
    }
  };

  const progress = ((questionNumber) / totalQuestions) * 100;

  return (
    <div className="animate-fade-in space-y-6">
        {/* Header Stats */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span className="font-medium">Question {questionNumber}</span>
            <span>/</span>
            <span>{totalQuestions}</span>
          </div>
          <div className="flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5">
            <span className="text-sm font-medium text-primary">Score: {currentScore}</span>
          </div>
        </div>

        {/* Progress Bar */}
        <Progress value={progress} />

        {/* Question */}
        <div className="glass-card p-6 md:p-8">
          <h2 className="font-serif text-xl md:text-2xl text-foreground leading-relaxed">
            {question.question}
          </h2>
        </div>

        {/* Answer Options */}
        <div className="grid gap-3">
          {question.options.map((option, index) => {
            const isSelected = selectedAnswer === option.letter;
            const isCorrectAnswer = option.letter === question.correctAnswer;
            const showAsCorrect = showFeedback && isCorrectAnswer;
            const showAsIncorrect = showFeedback && isSelected && !isCorrectAnswer;

            return (
              <button
                key={option.letter}
                ref={(el) => { optionRefs.current[index] = el; }}
                onClick={() => handleAnswerClick(option.letter, index)}
                onKeyDown={(e) => handleKeyDown(e, option.letter, index)}
                disabled={showFeedback}
                role="radio"
                aria-checked={isSelected}
                aria-label={`Option ${option.letter}: ${option.text}`}
                className={cn(
                  "answer-card flex items-center gap-4 text-left opacity-0 animate-slide-up",
                  isSelected && !showFeedback && "selected",
                  showAsCorrect && "correct",
                  showAsIncorrect && "incorrect",
                  showFeedback && !isSelected && !isCorrectAnswer && "disabled"
                )}
                style={{ animationDelay: `${index * 0.1}s`, animationFillMode: "forwards" }}
              >
                {/* Letter Badge */}
                <div
                  className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg font-semibold transition-all duration-300",
                    showAsCorrect && "bg-success text-success-foreground",
                    showAsIncorrect && "bg-destructive text-destructive-foreground",
                    isSelected && !showFeedback && "bg-primary text-primary-foreground",
                    !isSelected && !showFeedback && "bg-secondary text-secondary-foreground"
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
                    isSelected && !showFeedback && "text-primary"
                  )}
                >
                  {option.text}
                </span>
              </button>
            );
          })}
        </div>

        {/* Feedback Message */}
        {showFeedback && (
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
                The correct answer was: {question.correctAnswer}
              </p>
            )}
          </div>
        )}

        {/* Submit Button */}
        {!showFeedback && (
          <Button
            variant="golden"
            size="lg"
            className="w-full"
            onClick={handleSubmit}
            disabled={!selectedAnswer}
            aria-label={selectedAnswer ? `Submit answer ${selectedAnswer}` : 'Select an answer to submit'}
          >
            Submit Answer
          </Button>
        )}
    </div>
  );
};

export default Question;
