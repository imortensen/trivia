# Frontend Testing Guide

This document describes the testing setup and practices for the Trivia Game frontend.

## Overview

The frontend uses a comprehensive testing strategy with three layers:
1. **Unit Tests** - Test individual components and utilities in isolation
2. **Integration Tests** - Test component interactions and game flows  
3. **End-to-End (E2E) Tests** - Test the complete application in a real browser

## Testing Stack

- **[Vitest](https://vitest.dev/)** - Fast unit test runner built for Vite projects
- **[React Testing Library](https://testing-library.com/react)** - Component testing utilities
- **[jsdom](https://github.com/jsdom/jsdom)** - DOM simulation for unit tests
- **[Playwright](https://playwright.dev/)** - E2E testing in real browsers
- **[@testing-library/user-event](https://testing-library.com/docs/user-event/intro)** - Realistic user interaction simulation

## Running Tests

### Unit & Integration Tests

```bash
# Run all tests
npm test

# Run tests in watch mode (auto-rerun on changes)
npm test -- --watch

# Run tests with UI
npm run test:ui

# Run tests with coverage report
npm run test:coverage
```

### E2E Tests

```bash
# Run E2E tests (headless)
npm run test:e2e

# Run E2E tests with UI
npm run test:e2e:ui

# Run E2E tests in headed mode (see browser)
npm run test:e2e:headed
```

## Test Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── __tests__/
│   │   │   ├── LoadingSpinner.test.tsx
│   │   │   └── Question.test.tsx
│   │   └── ...
│   ├── context/
│   │   ├── __tests__/
│   │   │   └── GameContext.test.tsx
│   │   └── ...
│   ├── utils/
│   │   ├── __tests__/
│   │   │   ├── validation.test.ts
│   │   │   └── keyboard.test.ts
│   │   └── ...
│   └── test/
│       ├── setup.ts              # Global test configuration
│       ├── testUtils.tsx          # Custom render helpers
│       └── __tests__/
│           └── gameFlow.integration.test.tsx
├── e2e/
│   └── game.spec.ts               # E2E tests
├── vitest.config.ts               # Vitest configuration
└── playwright.config.ts           # Playwright configuration
```

## Test Coverage

### Components Tested

✅ **LoadingSpinner**
- Renders with different sizes
- Shows/hides custom messages
- Applies fullScreen styling correctly

✅ **Question**
- Displays question text and options
- Handles answer selection
- Shows correct/incorrect feedback
- Displays progress and score
- Keyboard navigation support

✅ **GameContext**
- State management
- Game lifecycle (start, update, end, reset)
- View navigation
- Error handling

### Utilities Tested

✅ **Validation**
- Category validation
- Question count validation
- Game ID validation
- Answer validation
- Session management (localStorage)

✅ **Keyboard**
- Focusable element detection
- Arrow key navigation
- Screen reader announcements
- Activation key handling

### Integration Tests

✅ **Game Flow**
- Complete game flow from setup to results
- Category selection
- Question answering
- Score tracking
- Error handling
- Session persistence

### E2E Tests

✅ **Full Application**
- Page loads correctly
- User can select categories
- User can adjust question count
- Navigation works
- Keyboard accessibility
- Mobile responsiveness
- Error states
- ARIA labels

## Writing Tests

### Component Tests

Use the custom `render` function from `testUtils.tsx` which wraps components with necessary providers:

```typescript
import { render, screen } from '../../test/testUtils'
import { describe, it, expect } from 'vitest'
import MyComponent from '../MyComponent'

describe('MyComponent', () => {
  it('renders correctly', () => {
    render(<MyComponent />)
    expect(screen.getByText('Hello')).toBeInTheDocument()
  })
})
```

### Testing User Interactions

Use `@testing-library/user-event` for realistic user interactions:

```typescript
import userEvent from '@testing-library/user-event'

it('handles button click', async () => {
  const user = userEvent.setup()
  render(<MyComponent />)
  
  const button = screen.getByRole('button', { name: /click me/i })
  await user.click(button)
  
  expect(screen.getByText('Clicked!')).toBeInTheDocument()
})
```

### Mocking API Calls

Mock `fetch` for testing API interactions:

```typescript
import { vi, beforeEach } from 'vitest'

beforeEach(() => {
  global.fetch = vi.fn()
})

it('fetches data', async () => {
  global.fetch = vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ data: 'test' })
  })
  
  // Test component that uses fetch
})
```

### Testing Context

Use `renderHook` from `@testing-library/react` to test hooks and context:

```typescript
import { renderHook, act } from '@testing-library/react'
import { GameProvider, useGame } from '../GameContext'

it('updates game state', () => {
  const { result } = renderHook(() => useGame(), {
    wrapper: GameProvider
  })
  
  act(() => {
    result.current.startGame('game-123', 'science', 10)
  })
  
  expect(result.current.gameState.gameId).toBe('game-123')
})
```

### E2E Tests

Write Playwright tests for critical user journeys:

```typescript
import { test, expect } from '@playwright/test'

test('user can complete a game', async ({ page }) => {
  await page.goto('/')
  
  // Select category
  await page.getByText('Science').click()
  
  // Start game
  await page.getByRole('button', { name: /Let's Go!/i }).click()
  
  // Wait for question
  await expect(page.getByRole('heading')).toContainText('Question 1')
})
```

## Best Practices

### 1. Test Behavior, Not Implementation

❌ **Bad:**
```typescript
expect(component.state.count).toBe(5)
```

✅ **Good:**
```typescript
expect(screen.getByText('Count: 5')).toBeInTheDocument()
```

### 2. Use Accessible Queries

Prefer queries that reflect how users interact with your app:

1. `getByRole` (best for accessibility)
2. `getByLabelText`
3. `getByPlaceholderText`
4. `getByText`
5. `getByTestId` (last resort)

### 3. Wait for Async Updates

Use `waitFor` for async operations:

```typescript
await waitFor(() => {
  expect(screen.getByText('Loaded!')).toBeInTheDocument()
})
```

### 4. Clean Up After Tests

The test setup automatically cleans up after each test. For manual cleanup:

```typescript
import { afterEach } from 'vitest'

afterEach(() => {
  localStorage.clear()
  vi.restoreAllMocks()
})
```

### 5. Test Edge Cases

- Empty states
- Loading states
- Error states
- Boundary values
- User input validation

## Coverage Goals

- **Overall**: > 80%
- **Components**: > 90%
- **Utilities**: > 95%
- **Critical Paths**: 100%

View coverage report:
```bash
npm run test:coverage
```

Coverage reports are generated in `coverage/` directory.

## Continuous Integration

Tests run automatically on:
- Pre-commit hooks (if configured)
- Pull requests
- Main branch pushes

Ensure all tests pass before merging code.

## Debugging Tests

### Debug in VS Code

Add a debugger statement and run:
```bash
npm test -- --inspect-brk --run
```

### Debug UI Mode

Use Vitest UI for interactive debugging:
```bash
npm run test:ui
```

### Debug E2E Tests

Run Playwright with UI mode:
```bash
npm run test:e2e:ui
```

Or run in headed mode to see the browser:
```bash
npm run test:e2e:headed
```

## Common Issues

### Issue: Tests timeout

**Solution:** Increase timeout or use `waitFor`:
```typescript
await waitFor(() => {
  expect(screen.getByText('Loaded')).toBeInTheDocument()
}, { timeout: 5000 })
```

### Issue: `localStorage` is not defined

**Solution:** It's already mocked in `setup.ts`. Ensure you're importing from `testUtils.tsx`.

### Issue: "Cannot find element"

**Solution:** 
- Check if element is rendered conditionally
- Use `findBy` queries for async elements
- Use `screen.debug()` to see current DOM

### Issue: E2E tests fail locally

**Solution:** Ensure backend is running on expected port:
```bash
# In backend directory
npm start
```

## Resources

- [Vitest Documentation](https://vitest.dev/)
- [React Testing Library](https://testing-library.com/react)
- [Playwright Documentation](https://playwright.dev/)
- [Testing Library Best Practices](https://testing-library.com/docs/guiding-principles)
- [Common Testing Patterns](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library)

## Support

For testing questions or issues:
1. Check this documentation
2. Review existing tests for examples
3. Consult team testing guidelines
4. Refer to official documentation linked above

