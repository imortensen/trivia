import React, { useState, useEffect, useRef } from 'react';
import Confetti from './Confetti';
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
  userAnswer: string | null;
  isCorrect: boolean | null;
}

const Question: React.FC<QuestionProps> = ({
  question,
  questionNumber,
  totalQuestions,
  currentScore,
  onAnswer,
  showFeedback,
  userAnswer,
  isCorrect,
}) => {
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [animateCard, setAnimateCard] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState<number>(0);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Reset states when question changes
  useEffect(() => {
    setSelectedAnswer(null);
    setShowConfetti(false);
    setAnimateCard(true);
    setFocusedIndex(0);
    
    // Announce new question to screen readers
    announceToScreenReader(
      `Question ${questionNumber} of ${totalQuestions}: ${question.question}`,
      'polite'
    );
    
    const timer = setTimeout(() => setAnimateCard(false), 500);
    return () => clearTimeout(timer);
  }, [question.id, questionNumber, totalQuestions, question.question]);

  // Show confetti on correct answer
  useEffect(() => {
    if (showFeedback && isCorrect) {
      setShowConfetti(true);
      announceToScreenReader('Correct! Well done!', 'assertive');
      const timer = setTimeout(() => setShowConfetti(false), 3000);
      return () => clearTimeout(timer);
    } else if (showFeedback && isCorrect === false) {
      announceToScreenReader(
        `Incorrect. The correct answer was ${question.correctAnswer}`,
        'assertive'
      );
    }
  }, [showFeedback, isCorrect, question.correctAnswer]);

  const handleAnswerClick = (answerLetter: string, index: number) => {
    if (showFeedback) return; // Prevent changing answer after submission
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

    // Handle arrow key navigation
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

    // Select option with Enter or Space
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleAnswerClick(optionLetter, index);
    }
  };

  const getOptionClassName = (optionLetter: string) => {
    const baseClass = 'w-full text-left px-6 py-4 rounded-lg border-2 transition-all duration-300 transform ';
    
    if (!showFeedback) {
      // Before answer submission
      if (selectedAnswer === optionLetter) {
        return baseClass + 'border-blue-500 bg-blue-50 font-medium scale-105 shadow-lg';
      }
      return baseClass + 'border-gray-300 hover:border-blue-400 hover:bg-blue-50 hover:scale-102 hover:shadow-md';
    } else {
      // After answer submission - show feedback
      if (optionLetter === question.correctAnswer) {
        return baseClass + 'border-green-500 bg-green-50 font-medium scale-105 shadow-lg ring-4 ring-green-200 celebration-pulse';
      }
      if (optionLetter === userAnswer && !isCorrect) {
        return baseClass + 'border-red-500 bg-red-50 font-medium scale-105 shadow-lg ring-4 ring-red-200 success-shake';
      }
      return baseClass + 'border-gray-300 opacity-50';
    }
  };

  const getOptionIcon = (optionLetter: string) => {
    if (!showFeedback) return null;
    
    if (optionLetter === question.correctAnswer) {
      return <span className="text-green-600 text-2xl font-bold animate-bounce">✓</span>;
    }
    if (optionLetter === userAnswer && !isCorrect) {
      return <span className="text-red-600 text-2xl font-bold animate-pulse">✗</span>;
    }
    return null;
  };

  return (
    <>
      <Confetti active={showConfetti} />
      
      <div 
        className={`bg-white rounded-lg shadow-lg p-6 sm:p-8 ${animateCard ? 'scale-in' : ''}`}
        role="form"
        aria-label="Trivia question"
      >
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-2">
          <div 
            className="text-sm font-medium text-gray-600 bg-gray-100 px-3 py-1 rounded-full"
            aria-label={`Question ${questionNumber} of ${totalQuestions}`}
          >
            Question {questionNumber} of {totalQuestions}
          </div>
          <div 
            className="text-lg font-bold text-blue-600 bg-blue-50 px-4 py-1 rounded-full"
            aria-label={`Current score: ${currentScore} points`}
          >
            Score: {currentScore}
          </div>
        </div>

        {/* Progress Bar */}
        <div 
          className="w-full bg-gray-200 rounded-full h-3 mb-6 overflow-hidden shadow-inner"
          role="progressbar"
          aria-valuenow={questionNumber}
          aria-valuemin={1}
          aria-valuemax={totalQuestions}
          aria-label={`Question ${questionNumber} of ${totalQuestions}`}
        >
          <div
            className="bg-gradient-to-r from-blue-500 to-purple-600 h-3 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${(questionNumber / totalQuestions) * 100}%` }}
          >
            <div className="h-full w-full bg-white opacity-20 animate-pulse"></div>
          </div>
        </div>

        {/* Question */}
        <h2 
          className="text-xl sm:text-2xl font-bold text-gray-800 mb-6 sm:mb-8 leading-relaxed"
          id="question-text"
        >
          {question.question}
        </h2>

        {/* Options */}
        <div 
          className="space-y-3 mb-6"
          role="radiogroup"
          aria-labelledby="question-text"
          aria-required="true"
        >
          {question.options.map((option, index) => (
            <button
              key={option.letter}
              ref={(el) => (optionRefs.current[index] = el)}
              onClick={() => handleAnswerClick(option.letter, index)}
              onKeyDown={(e) => handleKeyDown(e, option.letter, index)}
              disabled={showFeedback}
              role="radio"
              aria-checked={selectedAnswer === option.letter}
              aria-label={`Option ${option.letter}: ${option.text}`}
              aria-disabled={showFeedback}
              className={getOptionClassName(option.letter)}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-left">
                  <span className="font-bold text-lg" aria-hidden="true">{option.letter}.</span>{' '}
                  <span className="text-sm sm:text-base">{option.text}</span>
                </span>
                {getOptionIcon(option.letter)}
              </div>
            </button>
          ))}
        </div>

        {/* Feedback Message */}
        {showFeedback && (
          <div 
            className={`p-4 rounded-lg mb-4 shadow-md transition-all duration-300 ${
              isCorrect 
                ? 'bg-gradient-to-r from-green-50 to-green-100 border-2 border-green-300 text-green-800' 
                : 'bg-gradient-to-r from-red-50 to-red-100 border-2 border-red-300 text-red-800'
            } ${animateCard ? 'slide-up' : ''}`}
            role="alert"
            aria-live="assertive"
          >
            <p className="font-bold text-lg flex items-center gap-2">
              {isCorrect ? (
                <>
                  <span className="text-2xl" role="img" aria-label="celebration">🎉</span> 
                  <span>Excellent! That's correct!</span>
                </>
              ) : (
                <>
                  <span className="text-2xl" role="img" aria-label="info">💡</span> 
                  <span>Not quite right</span>
                </>
              )}
            </p>
            {!isCorrect && (
              <p className="text-sm mt-2 font-medium">
                The correct answer was: <span className="font-bold">{question.correctAnswer}</span>
              </p>
            )}
          </div>
        )}

        {/* Submit Button */}
        {!showFeedback && (
          <button
            onClick={handleSubmit}
            disabled={!selectedAnswer}
            aria-label={selectedAnswer ? `Submit answer ${selectedAnswer}` : 'Select an answer to submit'}
            aria-disabled={!selectedAnswer}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 px-6 rounded-lg font-bold text-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-300 disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95 focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-500"
          >
            Submit Answer
          </button>
        )}
      </div>
    </>
  );
};

export default Question;

