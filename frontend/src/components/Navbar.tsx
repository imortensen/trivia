import React from 'react';

interface NavbarProps {
  currentView: 'setup' | 'game' | 'results' | 'stats';
  onNavigate: (view: 'setup' | 'stats') => void;
  inGame?: boolean;
}

const Navbar: React.FC<NavbarProps> = ({ currentView, onNavigate, inGame = false }) => {
  return (
    <nav 
      className="bg-gradient-to-r from-white to-gray-50 shadow-lg border-b-2 border-blue-100 dark-bg"
      role="navigation"
      aria-label="Main navigation"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 sm:h-20">
          <div className="flex items-center">
            <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent flex items-center gap-2 animate-pulse">
              <span className="text-3xl sm:text-4xl" role="img" aria-label="target">🎯</span>
              <span className="hidden sm:inline">Trivia Game</span>
              <span className="sm:hidden">Trivia</span>
            </h1>
          </div>
          
          <div className="flex space-x-2 sm:space-x-4 items-center">
            <button
              onClick={() => onNavigate('setup')}
              disabled={inGame}
              aria-label="Start a new game"
              aria-current={currentView === 'setup' ? 'page' : undefined}
              aria-disabled={inGame}
              className={`px-3 sm:px-6 py-2 rounded-lg font-bold text-sm sm:text-base transition-all duration-300 transform focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-500 ${
                currentView === 'setup'
                  ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg scale-105'
                  : 'text-gray-700 hover:bg-gray-100 hover:scale-105 shadow-md'
              } ${inGame ? 'opacity-50 cursor-not-allowed' : 'hover:shadow-lg'}`}
            >
              <span className="hidden sm:inline" aria-hidden="true">➕ </span>
              <span className="hidden sm:inline">New Game</span>
              <span className="sm:hidden" aria-hidden="true">➕</span>
            </button>
            
            <button
              onClick={() => onNavigate('stats')}
              disabled={inGame}
              aria-label="View game statistics"
              aria-current={currentView === 'stats' ? 'page' : undefined}
              aria-disabled={inGame}
              className={`px-3 sm:px-6 py-2 rounded-lg font-bold text-sm sm:text-base transition-all duration-300 transform focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-500 ${
                currentView === 'stats'
                  ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg scale-105'
                  : 'text-gray-700 hover:bg-gray-100 hover:scale-105 shadow-md'
              } ${inGame ? 'opacity-50 cursor-not-allowed' : 'hover:shadow-lg'}`}
            >
              <span className="hidden sm:inline" aria-hidden="true">📊 </span>
              <span className="hidden sm:inline">Stats</span>
              <span className="sm:hidden" aria-hidden="true">📊</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

