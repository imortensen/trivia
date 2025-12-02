import React from 'react';
import './App.css';
import { GameProvider, useGame } from './context/GameContext';
import { ToastProvider } from './context/ToastContext';
import ErrorBoundary from './components/ErrorBoundary';
import SkipLink from './components/SkipLink';
import Navbar from './components/Navbar';
import GameSetup from './components/GameSetup';
import GamePlay from './components/GamePlay';
import Results from './components/Results';
import Stats from './components/Stats';

/**
 * Main App Content (uses GameContext)
 */
const AppContent: React.FC = () => {
  const {
    currentView,
    gameState,
    startGame,
    endGame,
    resetGame,
    navigateToSetup,
    navigateToStats,
    isInGame,
  } = useGame();

  const handleStartGame = (gameId: string, category: string, totalQuestions: number) => {
    startGame(gameId, category, totalQuestions);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Fun gradient background overlay */}
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-accent/5 to-transparent pointer-events-none" />
      
      <SkipLink />
      
      <Navbar
        currentView={currentView}
        onNavigate={(view) => {
          if (view === 'setup') {
            navigateToSetup();
          } else if (view === 'stats') {
            navigateToStats();
          }
        }}
        inGame={isInGame}
      />

      <main 
        id="main-content" 
        className="container mx-auto px-4 pt-24 pb-12 max-w-2xl relative"
        role="main"
        aria-label="Main content"
      >
        {currentView === 'setup' && (
          <section className="fade-in" aria-label="Game setup">
            <GameSetup onStartGame={handleStartGame} />
          </section>
        )}

        {currentView === 'game' && gameState.gameId && (
          <section className="fade-in" aria-label="Game play">
            <GamePlay
              gameId={gameState.gameId}
              category={gameState.category || 'Unknown'}
              totalQuestions={gameState.totalQuestions}
              onGameEnd={endGame}
            />
          </section>
        )}

        {currentView === 'results' && gameState.gameId && (
          <section className="fade-in" aria-label="Game results">
            <Results
              gameId={gameState.gameId}
              onPlayAgain={resetGame}
              onViewStats={navigateToStats}
            />
          </section>
        )}

        {currentView === 'stats' && (
          <section className="fade-in" aria-label="Statistics">
            <Stats onPlayAgain={resetGame} />
          </section>
        )}
      </main>
    </div>
  );
};

/**
 * Main App Component with Providers
 */
function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <GameProvider>
          <AppContent />
        </GameProvider>
      </ToastProvider>
    </ErrorBoundary>
  );
}

export default App;
