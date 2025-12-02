import { useState } from "react";
import { Navigation } from "@/components/trivia/Navigation";
import { GameSetup } from "@/components/trivia/GameSetup";
import { LoadingScreen } from "@/components/trivia/LoadingScreen";
import { QuestionCard } from "@/components/trivia/QuestionCard";
import { ResultsScreen } from "@/components/trivia/ResultsScreen";
import { StatsScreen } from "@/components/trivia/StatsScreen";
import { useTrivia } from "@/hooks/useTrivia";

const Index = () => {
  const [currentView, setCurrentView] = useState<"game" | "stats">("game");
  const {
    gameState,
    stats,
    startGame,
    selectAnswer,
    submitAnswer,
    nextQuestion,
    resetGame,
    getCurrentQuestion,
  } = useTrivia();

  const isPlaying = gameState.status === "playing" || gameState.status === "loading";
  const currentQuestion = getCurrentQuestion();

  const handleViewChange = (view: "game" | "stats") => {
    if (!isPlaying) {
      setCurrentView(view);
      if (view === "game") {
        resetGame();
      }
    }
  };

  const handlePlayAgain = () => {
    resetGame();
    setCurrentView("game");
  };

  const handleViewStats = () => {
    setCurrentView("stats");
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Fun gradient background */}
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-accent/5 to-transparent pointer-events-none" />

      <Navigation
        currentView={currentView}
        onViewChange={handleViewChange}
        isPlaying={isPlaying}
      />

      <main className="container mx-auto px-4 pt-24 pb-12 max-w-2xl relative">
        {currentView === "stats" ? (
          <StatsScreen stats={stats} onStartGame={() => handleViewChange("game")} />
        ) : (
          <>
            {gameState.status === "setup" && <GameSetup onStart={startGame} />}

            {gameState.status === "loading" && gameState.category && (
              <LoadingScreen
                category={gameState.category.name}
                questionCount={gameState.questionCount}
              />
            )}

            {gameState.status === "playing" && currentQuestion && (
              <>
                {/* Category Badge */}
                <div className="text-center mb-6">
                  <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm text-primary">
                    {gameState.category?.name}
                  </span>
                </div>

                <QuestionCard
                  question={currentQuestion}
                  questionNumber={gameState.currentQuestionIndex + 1}
                  totalQuestions={gameState.questions.length}
                  score={gameState.score}
                  selectedAnswer={gameState.selectedAnswer}
                  hasSubmitted={gameState.hasSubmitted}
                  onSelectAnswer={selectAnswer}
                  onSubmit={submitAnswer}
                  onNext={nextQuestion}
                  isLastQuestion={
                    gameState.currentQuestionIndex >= gameState.questions.length - 1
                  }
                />
              </>
            )}

            {gameState.status === "results" && gameState.category && (
              <ResultsScreen
                score={gameState.score}
                totalQuestions={gameState.questions.length}
                category={gameState.category.name}
                onPlayAgain={handlePlayAgain}
                onViewStats={handleViewStats}
              />
            )}
          </>
        )}
      </main>
    </div>
  );
};

export default Index;
