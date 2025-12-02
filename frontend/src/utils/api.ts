/**
 * API Configuration and Base URL
 */

// Get API URL from environment or use default
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

// API Configuration
export const API_CONFIG = {
  TIMEOUT: 30000, // 30 seconds
  MAX_RETRIES: 3,
  RETRY_DELAY: 1000, // 1 second
  SESSION_TIMEOUT: 1800000, // 30 minutes
};

/**
 * API endpoints
 */
export const API_ENDPOINTS = {
  health: `${API_BASE_URL}/api/health`,
  categories: `${API_BASE_URL}/api/categories`,
  gameStart: `${API_BASE_URL}/api/game/start`,
  gameQuestion: (gameId: string) => `${API_BASE_URL}/api/game/${gameId}/question`,
  gameAnswer: `${API_BASE_URL}/api/game/answer`,
  gameEnd: (gameId: string) => `${API_BASE_URL}/api/game/${gameId}/end`,
  statsGames: `${API_BASE_URL}/api/stats/games`,
  statsSummary: `${API_BASE_URL}/api/stats/summary`,
  statsGame: (id: number) => `${API_BASE_URL}/api/stats/game/${id}`,
  statsCategories: `${API_BASE_URL}/api/stats/categories`,
  statsRecent: `${API_BASE_URL}/api/stats/recent`,
};

/**
 * API Error class with enhanced error information
 */
export class ApiError extends Error {
  statusCode?: number;
  response?: unknown;
  isRetryable: boolean;
  
  constructor(
    message: string,
    statusCode?: number,
    response?: unknown,
    isRetryable: boolean = false
  ) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.response = response;
    this.isRetryable = isRetryable;
  }
}

/**
 * Error message mappings for user-friendly messages
 */
export const ERROR_MESSAGES = {
  NETWORK_ERROR: '🌐 Cannot connect to the server. Please check your internet connection and try again.',
  TIMEOUT_ERROR: '⏱️ The request took too long. Please try again.',
  SERVER_ERROR: '🔧 Our servers are having trouble. Please try again in a moment.',
  NOT_FOUND: '🔍 The requested resource was not found.',
  UNAUTHORIZED: '🔐 You are not authorized to perform this action.',
  BAD_REQUEST: '⚠️ Invalid request. Please check your input and try again.',
  SESSION_EXPIRED: '⏰ Your session has expired. Please start a new game.',
  VALIDATION_ERROR: '📝 Please check your input and try again.',
  UNKNOWN_ERROR: '❓ An unexpected error occurred. Please try again.',
};

/**
 * Get user-friendly error message based on status code
 */
export function getUserFriendlyErrorMessage(
  error: ApiError | Error,
  context?: string
): string {
  if (error instanceof ApiError) {
    // Map status codes to friendly messages
    switch (error.statusCode) {
      case 0:
        return ERROR_MESSAGES.NETWORK_ERROR;
      case 400:
        return error.message || ERROR_MESSAGES.BAD_REQUEST;
      case 401:
        return ERROR_MESSAGES.UNAUTHORIZED;
      case 404:
        return context ? `${ERROR_MESSAGES.NOT_FOUND} (${context})` : ERROR_MESSAGES.NOT_FOUND;
      case 408:
        return ERROR_MESSAGES.TIMEOUT_ERROR;
      case 500:
      case 502:
      case 503:
      case 504:
        return ERROR_MESSAGES.SERVER_ERROR;
      default:
        return error.message || ERROR_MESSAGES.UNKNOWN_ERROR;
    }
  }
  
  if (error.message.includes('timeout') || error.message.includes('Timeout')) {
    return ERROR_MESSAGES.TIMEOUT_ERROR;
  }
  
  if (error.message.includes('network') || error.message.includes('Network')) {
    return ERROR_MESSAGES.NETWORK_ERROR;
  }
  
  return error.message || ERROR_MESSAGES.UNKNOWN_ERROR;
}

/**
 * Check if an error is retryable
 */
function isRetryableError(error: ApiError): boolean {
  // Network errors and timeouts are retryable
  if (error.statusCode === 0 || error.statusCode === 408) {
    return true;
  }
  
  // Server errors (5xx) are retryable
  if (error.statusCode && error.statusCode >= 500 && error.statusCode < 600) {
    return true;
  }
  
  return false;
}

/**
 * Sleep utility for retry delays
 */
function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Fetch with timeout support
 */
async function fetchWithTimeout(
  url: string,
  options?: RequestInit,
  timeout: number = API_CONFIG.TIMEOUT
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    if (error instanceof Error && error.name === 'AbortError') {
      throw new ApiError(ERROR_MESSAGES.TIMEOUT_ERROR, 408, null, true);
    }
    throw error;
  }
}

/**
 * Generic fetch wrapper with timeout, retry, and error handling
 */
export async function apiFetch<T>(
  url: string,
  options?: RequestInit,
  retries: number = API_CONFIG.MAX_RETRIES
): Promise<T> {
  let lastError: ApiError | null = null;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const response = await fetchWithTimeout(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options?.headers,
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const error = new ApiError(
          errorData.error || `HTTP ${response.status}: ${response.statusText}`,
          response.status,
          errorData,
          isRetryableError(new ApiError('', response.status))
        );
        
        // Don't retry if error is not retryable
        if (!error.isRetryable) {
          throw error;
        }
        
        lastError = error;
        
        // Don't retry on last attempt
        if (attempt < retries) {
          await sleep(API_CONFIG.RETRY_DELAY * (attempt + 1)); // Exponential backoff
          continue;
        }
        
        throw error;
      }

      return await response.json();
    } catch (error) {
      if (error instanceof ApiError) {
        lastError = error;
        
        // Don't retry if error is not retryable
        if (!error.isRetryable || attempt >= retries) {
          throw error;
        }
        
        await sleep(API_CONFIG.RETRY_DELAY * (attempt + 1));
        continue;
      }
      
      if (error instanceof TypeError && error.message === 'Failed to fetch') {
        const networkError = new ApiError(
          ERROR_MESSAGES.NETWORK_ERROR,
          0,
          null,
          true
        );
        lastError = networkError;
        
        // Retry network errors
        if (attempt < retries) {
          await sleep(API_CONFIG.RETRY_DELAY * (attempt + 1));
          continue;
        }
        
        throw networkError;
      }
      
      throw new ApiError(
        error instanceof Error ? error.message : ERROR_MESSAGES.UNKNOWN_ERROR
      );
    }
  }

  // Should never reach here, but TypeScript needs it
  throw lastError || new ApiError(ERROR_MESSAGES.UNKNOWN_ERROR);
}

/**
 * Check if the API is reachable
 */
export async function checkApiHealth(): Promise<boolean> {
  try {
    await apiFetch(API_ENDPOINTS.health, {}, 0); // No retries for health check
    return true;
  } catch {
    return false;
  }
}

