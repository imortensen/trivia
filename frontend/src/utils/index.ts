// Utility exports
export { 
  API_BASE_URL, 
  API_ENDPOINTS, 
  API_CONFIG,
  apiFetch, 
  ApiError,
  getUserFriendlyErrorMessage,
  checkApiHealth,
  ERROR_MESSAGES,
} from './api';

export {
  validateCategory,
  validateQuestionCount,
  validateGameId,
  validateAnswer,
  validateRequired,
  validateGameSetup,
  SessionManager,
  type ValidationResult,
} from './validation';

export {
  isFocusable,
  getFocusableElements,
  trapFocus,
  isActivationKey,
  handleArrowNavigation,
  createKeyboardClickHandler,
  announceToScreenReader,
  focusFirstError,
  skipToMainContent,
} from './keyboard';

