/**
 * Keyboard navigation utilities and handlers
 */

/**
 * Check if an element is focusable
 */
export function isFocusable(element: HTMLElement): boolean {
  const focusableSelectors = [
    'a[href]',
    'button:not([disabled])',
    'textarea:not([disabled])',
    'input:not([disabled])',
    'select:not([disabled])',
    '[tabindex]:not([tabindex="-1"])',
  ];

  return focusableSelectors.some((selector) => element.matches(selector));
}

/**
 * Get all focusable elements within a container
 */
export function getFocusableElements(container: HTMLElement): HTMLElement[] {
  const selector = [
    'a[href]',
    'button:not([disabled])',
    'textarea:not([disabled])',
    'input:not([disabled])',
    'select:not([disabled])',
    '[tabindex]:not([tabindex="-1"])',
  ].join(',');

  return Array.from(container.querySelectorAll(selector));
}

/**
 * Trap focus within a container (useful for modals)
 */
export function trapFocus(
  container: HTMLElement,
  event: KeyboardEvent
): void {
  if (event.key !== 'Tab') return;

  const focusableElements = getFocusableElements(container);
  const firstElement = focusableElements[0];
  const lastElement = focusableElements[focusableElements.length - 1];

  if (event.shiftKey) {
    // Shift + Tab
    if (document.activeElement === firstElement) {
      event.preventDefault();
      lastElement?.focus();
    }
  } else {
    // Tab
    if (document.activeElement === lastElement) {
      event.preventDefault();
      firstElement?.focus();
    }
  }
}

/**
 * Handle keyboard activation (Enter or Space)
 */
export function isActivationKey(event: React.KeyboardEvent): boolean {
  return event.key === 'Enter' || event.key === ' ';
}

/**
 * Handle arrow key navigation in a list
 */
export function handleArrowNavigation(
  event: React.KeyboardEvent,
  currentIndex: number,
  totalItems: number,
  onNavigate: (newIndex: number) => void,
  vertical: boolean = true
): void {
  const upKey = vertical ? 'ArrowUp' : 'ArrowLeft';
  const downKey = vertical ? 'ArrowDown' : 'ArrowRight';

  if (event.key === upKey) {
    event.preventDefault();
    const newIndex = currentIndex > 0 ? currentIndex - 1 : totalItems - 1;
    onNavigate(newIndex);
  } else if (event.key === downKey) {
    event.preventDefault();
    const newIndex = currentIndex < totalItems - 1 ? currentIndex + 1 : 0;
    onNavigate(newIndex);
  } else if (event.key === 'Home') {
    event.preventDefault();
    onNavigate(0);
  } else if (event.key === 'End') {
    event.preventDefault();
    onNavigate(totalItems - 1);
  }
}

/**
 * Create keyboard event handler for button-like elements
 */
export function createKeyboardClickHandler(
  onClick: (event: React.MouseEvent | React.KeyboardEvent) => void
) {
  return (event: React.KeyboardEvent) => {
    if (isActivationKey(event)) {
      event.preventDefault();
      onClick(event as unknown as React.MouseEvent);
    }
  };
}

/**
 * Announce message to screen readers
 */
export function announceToScreenReader(
  message: string,
  priority: 'polite' | 'assertive' = 'polite'
): void {
  const announcement = document.createElement('div');
  announcement.setAttribute('role', 'status');
  announcement.setAttribute('aria-live', priority);
  announcement.setAttribute('aria-atomic', 'true');
  announcement.className = 'sr-only';
  announcement.textContent = message;

  document.body.appendChild(announcement);

  // Remove after announcement
  setTimeout(() => {
    document.body.removeChild(announcement);
  }, 1000);
}

/**
 * Focus first error in a form
 */
export function focusFirstError(container: HTMLElement): void {
  const errorElement = container.querySelector('[aria-invalid="true"]');
  if (errorElement instanceof HTMLElement) {
    errorElement.focus();
  }
}

/**
 * Skip to main content (bypass navigation)
 */
export function skipToMainContent(): void {
  const main = document.querySelector('main');
  if (main) {
    main.setAttribute('tabindex', '-1');
    main.focus();
    // Remove tabindex after focus
    setTimeout(() => main.removeAttribute('tabindex'), 100);
  }
}

