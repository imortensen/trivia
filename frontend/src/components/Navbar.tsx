import React from 'react';
import { Target, Plus, BarChart3 } from 'lucide-react';
import { Button } from './ui/button';
import { cn } from '../lib/utils';

interface NavbarProps {
  currentView: 'setup' | 'game' | 'results' | 'stats';
  onNavigate: (view: 'setup' | 'stats') => void;
  inGame?: boolean;
}

const Navbar: React.FC<NavbarProps> = ({ currentView, onNavigate, inGame = false }) => {
  return (
    <nav 
      className="fixed top-0 left-0 right-0 z-50 border-b border-border bg-background/80 backdrop-blur-xl"
      role="navigation"
      aria-label="Main navigation"
    >
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <Target className="h-5 w-5 text-primary" />
            </div>
            <span className="font-serif text-xl text-foreground">
              <span className="hidden sm:inline">Trivia</span> Game
            </span>
          </div>

          {/* Navigation Buttons */}
          <div className="flex items-center gap-2">
            <Button
              variant={currentView === 'setup' ? 'golden' : 'ghost'}
              size="sm"
              onClick={() => onNavigate('setup')}
              disabled={inGame}
              aria-label="Start a new game"
              aria-current={currentView === 'setup' ? 'page' : undefined}
              className={cn(
                "transition-all duration-300",
                inGame && "opacity-50"
              )}
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">New Game</span>
            </Button>
            <Button
              variant={currentView === 'stats' ? 'golden' : 'ghost'}
              size="sm"
              onClick={() => onNavigate('stats')}
              disabled={inGame}
              aria-label="View game statistics"
              aria-current={currentView === 'stats' ? 'page' : undefined}
              className={cn(
                "transition-all duration-300",
                inGame && "opacity-50"
              )}
            >
              <BarChart3 className="h-4 w-4" />
              <span className="hidden sm:inline">Stats</span>
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

