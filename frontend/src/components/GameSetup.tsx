import React, { useState, useEffect } from 'react';
import { API_ENDPOINTS, apiFetch, ApiError, getUserFriendlyErrorMessage, checkApiHealth } from '../utils/api';
import { validateGameSetup, SessionManager } from '../utils/validation';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from './LoadingSpinner';

interface Category {
  id: string;
  name: string;
  description: string;
}

interface GameSetupProps {
  onStartGame: (gameId: string, category: string, totalQuestions: number) => void;
}

const GameSetup: React.FC<GameSetupProps> = ({ onStartGame }) => {
  const { showError, showWarning, showSuccess } = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [questionCount, setQuestionCount] = useState<number>(5);
  const [loading, setLoading] = useState<boolean>(true);
  const [starting, setStarting] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [validationErrors, setValidationErrors] = useState<{ category?: string; count?: string }>({});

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
      
      // Check API health first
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
    setValidationErrors((prev) => ({ ...prev, category: undefined }));
  };

  const handleQuestionCountChange = (newCount: number) => {
    setQuestionCount(newCount);
    setValidationErrors((prev) => ({ ...prev, count: undefined }));
  };

  const handleStartGame = async () => {
    // Client-side validation
    const validation = validateGameSetup(selectedCategory, questionCount);
    
    if (!validation.isValid) {
      setError(validation.error || 'Invalid input');
      showWarning(validation.error || 'Invalid input');
      return;
    }

    try {
      setStarting(true);
      setError('');
      setValidationErrors({});
      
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

      // Store session
      SessionManager.setSession(data.gameId, data.category, data.totalQuestions);
      
      showSuccess(`Game started! Get ready for ${data.totalQuestions} questions!`, 2000);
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

  // Show retry option if categories failed to load
  if (error && categories.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-xl p-8 scale-in">
          <div className="text-center">
            <div className="text-6xl mb-4">⚠️</div>
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Connection Error</h2>
            <p className="text-gray-600 mb-6">{error}</p>
            <div className="flex gap-4 justify-center">
              <button
                onClick={fetchCategories}
                className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 px-6 rounded-lg font-bold hover:from-blue-700 hover:to-purple-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95"
              >
                🔄 Retry Connection
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (starting) {
    const categoryName = categories.find((c) => c.id === selectedCategory)?.name || selectedCategory;
    
    return (
      <div className="max-w-2xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-2xl p-8 scale-in">
          <LoadingSpinner message="Generating questions..." size="large" fullScreen={false} />
          <div className="mt-6 text-center space-y-3">
            <p className="text-gray-600 text-lg font-medium">
              🤖 Our AI is crafting {questionCount} unique {categoryName} question{questionCount !== 1 ? 's' : ''} for you...
            </p>
            <p className="text-gray-500 text-sm">
              This usually takes just a few seconds
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4">
      <div className="bg-white rounded-lg shadow-xl p-6 sm:p-8 scale-in">
        <div className="text-center mb-6">
          <div className="text-5xl mb-3">🎯</div>
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-2">Start a New Game</h2>
          <p className="text-gray-600">Choose a category and number of questions to begin</p>
        </div>

        {error && (
          <div className="bg-gradient-to-r from-red-50 to-red-100 border-2 border-red-400 text-red-700 px-4 py-3 rounded-lg mb-6 shadow-md slide-down">
            <div className="flex items-center gap-2">
              <span className="text-xl">⚠️</span>
              <span className="font-medium">{error}</span>
            </div>
          </div>
        )}

        {/* Category Selection */}
        <div className="mb-6">
          <label className="block text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
            <span className="text-lg">📚</span>
            Select Category
          </label>
          <select
            value={selectedCategory}
            onChange={(e) => handleCategoryChange(e.target.value)}
            className={`w-full px-4 py-3 border-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 font-medium shadow-sm hover:shadow-md ${
              validationErrors.category ? 'border-red-500' : 'border-gray-300'
            }`}
          >
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          {selectedCategory && (
            <p className="mt-3 text-sm text-gray-600 bg-blue-50 p-3 rounded-lg border border-blue-200 slide-up">
              {categories.find((c) => c.id === selectedCategory)?.description}
            </p>
          )}
        </div>

        {/* Question Count Selection */}
        <div className="mb-8">
          <label className="block text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
            <span className="text-lg">🔢</span>
            Number of Questions
          </label>
          <div className="flex items-center space-x-4">
            <input
              type="range"
              min="1"
              max="20"
              value={questionCount}
              onChange={(e) => handleQuestionCountChange(parseInt(e.target.value))}
              className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
            <input
              type="number"
              min="1"
              max="20"
              value={questionCount}
              onChange={(e) => handleQuestionCountChange(parseInt(e.target.value))}
              className={`w-20 px-3 py-2 border-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-bold text-center text-lg shadow-sm ${
                validationErrors.count ? 'border-red-500' : 'border-gray-300'
              }`}
            />
          </div>
          <div className="mt-2 text-center">
            <span className="inline-block bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-semibold">
              {questionCount} question{questionCount !== 1 ? 's' : ''}
            </span>
          </div>
        </div>

        {/* Start Game Button */}
        <button
          onClick={handleStartGame}
          disabled={!selectedCategory || starting}
          className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 px-6 rounded-lg font-bold text-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-300 disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95"
        >
          {starting ? '⏳ Starting...' : '🚀 Start Game'}
        </button>
      </div>
    </div>
  );
};

export default GameSetup;

