import React, { useState, useEffect } from 'react';
import { 
  Play, Brain, FlaskConical, Scroll, Globe, BookOpen, 
  Clapperboard, Music, Trophy, Laptop, Palette, Zap,
  UtensilsCrossed, PawPrint, Rocket, Star, RefreshCw, AlertCircle
} from 'lucide-react';
import { API_ENDPOINTS, apiFetch, ApiError, getUserFriendlyErrorMessage, checkApiHealth } from '../utils/api';
import { validateGameSetup, SessionManager } from '../utils/validation';
import { useToast } from '../context/ToastContext';
import { Button } from './ui/button';
import { Slider } from './ui/slider';
import { cn } from '../lib/utils';
import LoadingSpinner from './LoadingSpinner';

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Brain, FlaskConical, Scroll, Globe, BookOpen, 
  Clapperboard, Music, Trophy, Laptop, Palette, Zap,
  UtensilsCrossed, PawPrint, Rocket, Star,
  general: Brain,
  science: FlaskConical,
  history: Scroll,
  geography: Globe,
  literature: BookOpen,
  movies: Clapperboard,
  music: Music,
  sports: Trophy,
  technology: Laptop,
  art: Palette,
  mythology: Zap,
  food: UtensilsCrossed,
  animals: PawPrint,
  space: Rocket,
  popculture: Star,
};

interface Category {
  id: string;
  name: string;
  description: string;
}

interface GameSetupProps {
  onStartGame: (gameId: string, category: string, totalQuestions: number) => void;
}

const GameSetup: React.FC<GameSetupProps> = ({ onStartGame }) => {
  const { showError, showWarning } = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [questionCount, setQuestionCount] = useState<number>(5);
  const [loading, setLoading] = useState<boolean>(true);
  const [starting, setStarting] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    fetchCategories();
    checkForExpiredSession();
  }, []);

  const checkForExpiredSession = () => {
    if (SessionManager.isSessionExpired()) {
      const session = SessionManager.getSession();
      if (session) {
        showWarning('Your previous session expired. Please start a new game.');
        SessionManager.clearSession();
      }
    }
  };

  const fetchCategories = async () => {
    try {
      setLoading(true);
      
      const isHealthy = await checkApiHealth();
      if (!isHealthy) {
        throw new ApiError('Cannot connect to server', 0);
      }
      
      const data = await apiFetch<{ categories: Category[] }>(API_ENDPOINTS.categories);
      setCategories(data.categories);
      if (data.categories.length > 0) {
        setSelectedCategory(data.categories[0].id);
      }
      setError('');
    } catch (err) {
      const errorMessage = getUserFriendlyErrorMessage(
        err instanceof Error ? err : new Error('Unknown error'),
        'categories'
      );
      setError(errorMessage);
      showError(errorMessage, 7000);
      console.error('Error fetching categories:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryChange = (newCategory: string) => {
    setSelectedCategory(newCategory);
  };

  const handleQuestionCountChange = (value: number[]) => {
    setQuestionCount(value[0]);
  };

  const handleStartGame = async () => {
    const validation = validateGameSetup(selectedCategory, questionCount);
    
    if (!validation.isValid) {
      setError(validation.error || 'Invalid input');
      showWarning(validation.error || 'Invalid input');
      return;
    }

    try {
      setStarting(true);
      setError('');
      
      const data = await apiFetch<{
        gameId: string;
        category: string;
        totalQuestions: number;
      }>(API_ENDPOINTS.gameStart, {
        method: 'POST',
        body: JSON.stringify({
          category: selectedCategory,
          questionCount,
        }),
      });

      SessionManager.setSession(data.gameId, data.category, data.totalQuestions);
      
      onStartGame(data.gameId, data.category, data.totalQuestions);
    } catch (err) {
      const errorMessage = getUserFriendlyErrorMessage(
        err instanceof Error ? err : new Error('Unknown error'),
        'start game'
      );
      setError(errorMessage);
      showError(errorMessage, 7000);
      console.error('Error starting game:', err);
      setStarting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading categories..." />;
  }

  // Error state
  if (error && categories.length === 0) {
    return (
      <div className="animate-fade-in space-y-8">
        <div className="glass-card p-8 text-center">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-destructive/10 mb-4">
            <AlertCircle className="h-8 w-8 text-destructive" />
          </div>
          <h2 className="font-serif text-2xl text-foreground mb-2">Connection Error</h2>
          <p className="text-muted-foreground mb-6">{error}</p>
          <Button variant="golden" size="lg" onClick={fetchCategories}>
            <RefreshCw className="h-5 w-5" />
            Retry Connection
          </Button>
        </div>
      </div>
    );
  }

  // Loading state while starting game
  if (starting) {
    const categoryName = categories.find((c) => c.id === selectedCategory)?.name || selectedCategory;
    
    return (
      <div className="animate-fade-in space-y-8">
        <div className="glass-card p-8">
          <LoadingSpinner message="Preparing your challenge..." size="large" fullScreen={false} />
          <div className="mt-6 text-center space-y-3">
            <p className="text-foreground text-lg font-medium">
              Generating {questionCount} {categoryName} question{questionCount !== 1 ? 's' : ''} crafted just for you...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="font-serif text-4xl md:text-5xl text-foreground mb-3">
          Pick Your Challenge!
        </h1>
        <p className="text-muted-foreground text-lg">
          Choose a category and let's see what you've got
        </p>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="glass-card p-4 border-destructive/50 bg-destructive/5 animate-scale-in">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-destructive" />
            <span className="font-medium text-destructive">{error}</span>
          </div>
        </div>
      )}

      {/* Category Selection */}
      <div className="space-y-4">
        <label className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
          Categories
        </label>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {categories.map((category, index) => {
            const IconComponent = iconMap[category.id] || Brain;
            const isSelected = selectedCategory === category.id;
            
            return (
              <button
                key={category.id}
                onClick={() => handleCategoryChange(category.id)}
                className={cn(
                  "glass-card-hover p-4 text-left transition-all duration-300 opacity-0 animate-slide-up group",
                  isSelected && "border-primary bg-primary/10 shadow-glow",
                  !isSelected && "hover:border-primary/50 hover:bg-primary/5"
                )}
                style={{ animationDelay: `${index * 0.03}s`, animationFillMode: "forwards" }}
              >
                <div className="flex items-start gap-3">
                  <div className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-all duration-300",
                    isSelected 
                      ? "bg-primary text-primary-foreground scale-110" 
                      : "bg-secondary text-secondary-foreground group-hover:scale-105"
                  )}>
                    <IconComponent className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className={cn(
                      "font-semibold truncate transition-colors duration-300 text-sm",
                      isSelected ? "text-primary" : "text-foreground"
                    )}>
                      {category.name}
                    </p>
                    <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
                      {category.description}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Question Count */}
      <div className="glass-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
            How Many Questions?
          </label>
          <span className="text-3xl font-serif text-primary font-bold">{questionCount}</span>
        </div>
        <Slider
          value={[questionCount]}
          onValueChange={handleQuestionCountChange}
          min={1}
          max={20}
          step={1}
          className="w-full"
        />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>Quick Quiz</span>
          <span>Full Challenge</span>
        </div>
      </div>

      {/* Start Button */}
      <Button
        variant="golden"
        size="xl"
        className="w-full group"
        onClick={handleStartGame}
        disabled={!selectedCategory || starting}
      >
        <Play className="h-5 w-5 transition-transform group-hover:scale-110" />
        Let's Go!
      </Button>
    </div>
  );
};

export default GameSetup;
