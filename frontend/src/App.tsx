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
    <div className="min-h-screen bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 animate-gradient">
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
        className="container mx-auto px-2 sm:px-4 py-4 sm:py-8"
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
