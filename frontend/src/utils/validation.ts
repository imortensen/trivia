/**
 * Input validation utilities
 */

export interface ValidationResult {
  isValid: boolean;
  error?: string;
}

/**
 * Validate category selection
 */
export function validateCategory(category: string | undefined | null): ValidationResult {
  if (!category || category.trim() === '') {
    return {
      isValid: false,
      error: 'Please select a category',
    };
  }
  return { isValid: true };
}

/**
 * Validate question count
 */
export function validateQuestionCount(count: number | string): ValidationResult {
  const numCount = typeof count === 'string' ? parseInt(count, 10) : count;

  if (isNaN(numCount)) {
    return {
      isValid: false,
      error: 'Question count must be a number',
    };
  }

  if (numCount < 1) {
    return {
      isValid: false,
      error: 'Question count must be at least 1',
    };
  }

  if (numCount > 20) {
    return {
      isValid: false,
      error: 'Question count cannot exceed 20',
    };
  }

  return { isValid: true };
}

/**
 * Validate game ID
 */
export function validateGameId(gameId: string | undefined | null): ValidationResult {
  if (!gameId || gameId.trim() === '') {
    return {
      isValid: false,
      error: 'Invalid game session. Please start a new game.',
    };
  }
  return { isValid: true };
}

/**
 * Validate answer selection
 */
export function validateAnswer(answer: string | undefined | null): ValidationResult {
  if (!answer || !['A', 'B', 'C', 'D'].includes(answer.toUpperCase())) {
    return {
      isValid: false,
      error: 'Please select a valid answer (A, B, C, or D)',
    };
  }
  return { isValid: true };
}

/**
 * Validate that required fields are present
 */
export function validateRequired(
  value: unknown,
  fieldName: string = 'This field'
): ValidationResult {
  if (value === undefined || value === null || value === '') {
    return {
      isValid: false,
      error: `${fieldName} is required`,
    };
  }
  return { isValid: true };
}

/**
 * Validate all game setup inputs at once
 */
export function validateGameSetup(
  category: string | undefined | null,
  questionCount: number | string
): ValidationResult {
  // Validate category
  const categoryValidation = validateCategory(category);
  if (!categoryValidation.isValid) {
    return categoryValidation;
  }

  // Validate question count
  const countValidation = validateQuestionCount(questionCount);
  if (!countValidation.isValid) {
    return countValidation;
  }

  return { isValid: true };
}

/**
 * Session management utilities
 */
export class SessionManager {
  private static readonly GAME_SESSION_KEY = 'trivia_game_session';
  private static readonly SESSION_TIMEOUT = 1800000; // 30 minutes

  /**
   * Store game session with timestamp
   */
  static setSession(gameId: string, category: string, totalQuestions: number): void {
    const session = {
      gameId,
      category,
      totalQuestions,
      timestamp: Date.now(),
    };
    localStorage.setItem(this.GAME_SESSION_KEY, JSON.stringify(session));
  }

  /**
   * Get current game session if valid
   */
  static getSession(): {
    gameId: string;
    category: string;
    totalQuestions: number;
    timestamp: number;
  } | null {
    try {
      const sessionStr = localStorage.getItem(this.GAME_SESSION_KEY);
      if (!sessionStr) return null;

      const session = JSON.parse(sessionStr);
      
      // Check if session has expired
      if (Date.now() - session.timestamp > this.SESSION_TIMEOUT) {
        this.clearSession();
        return null;
      }

      return session;
    } catch {
      this.clearSession();
      return null;
    }
  }

  /**
   * Check if session is expired
   */
  static isSessionExpired(): boolean {
    const session = this.getSession();
    return session === null;
  }

  /**
   * Clear game session
   */
  static clearSession(): void {
    localStorage.removeItem(this.GAME_SESSION_KEY);
  }

  /**
   * Update session timestamp (keep alive)
   */
  static updateSessionTimestamp(): void {
    const session = this.getSession();
    if (session) {
      this.setSession(session.gameId, session.category, session.totalQuestions);
    }
  }
}

