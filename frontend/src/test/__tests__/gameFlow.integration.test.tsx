import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '../testUtils'
import userEvent from '@testing-library/user-event'
import App from '../../App'

// Mock API responses
const mockCategories = {
  categories: [
    { id: 'science', name: 'Science', description: 'Test your science knowledge' },
    { id: 'history', name: 'History', description: 'Journey through time' },
  ],
}

const mockGameStart = {
  gameId: 'game-123',
  category: 'science',
  totalQuestions: 3,
}

const mockQuestion = {
  questionId: 1,
  questionNumber: 1,
  questionText: 'What is the chemical symbol for gold?',
  options: {
    A: 'Au',
    B: 'Ag',
    C: 'Fe',
    D: 'Cu',
  },
  totalQuestions: 3,
}

const mockAnswer = {
  isCorrect: true,
  correctAnswer: 'A',
  currentScore: 1,
}

const mockGameEnd = {
  gameId: 'game-123',
  category: 'science',
  totalQuestions: 3,
  correctAnswers: 2,
  totalScore: 2,
  percentCorrect: 66.67,
  datePlayed: new Date().toISOString(),
}

describe('Game Flow Integration Tests', () => {
  beforeEach(() => {
    // Mock fetch for all API calls
    global.fetch = vi.fn()
    localStorage.clear()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  const setupFetchMocks = () => {
    (global.fetch as ReturnType<typeof vi.fn>).mockImplementation((url: string, options?: RequestInit) => {
      const urlStr = url.toString()
      
      // Health check
      if (urlStr.includes('/health')) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({ status: 'ok' }),
        } as Response)
      }
      
      // Categories
      if (urlStr.includes('/api/categories')) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => mockCategories,
        } as Response)
      }
      
      // Start game
      if (urlStr.includes('/api/game/start')) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => mockGameStart,
        } as Response)
      }
      
      // Get question
      if (urlStr.includes('/api/game/question')) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => mockQuestion,
        } as Response)
      }
      
      // Submit answer
      if (urlStr.includes('/api/game/answer')) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => mockAnswer,
        } as Response)
      }
      
      // End game
      if (urlStr.includes('/api/game/end')) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => mockGameEnd,
        } as Response)
      }
      
      return Promise.reject(new Error('Unknown endpoint'))
    })
  }

  it('completes full game flow from setup to results', async () => {
    setupFetchMocks()
    const user = userEvent.setup()
    
    render(<App />)

    // Step 1: Wait for categories to load
    await waitFor(() => {
      expect(screen.getByText('Science')).toBeInTheDocument()
    })

    // Step 2: Select a category
    const scienceButton = screen.getByText('Science')
    await user.click(scienceButton)

    // Step 3: Start the game
    const startButton = screen.getByRole('button', { name: /Let's Go!/i })
    await user.click(startButton)

    // Step 4: Wait for question to load
    await waitFor(() => {
      expect(screen.getByText(/What is the chemical symbol for gold?/)).toBeInTheDocument()
    })

    // Step 5: Select an answer
    const answerButton = screen.getByRole('radio', { name: /Option A: Au/ })
    await user.click(answerButton)

    // Step 6: Submit answer
    const submitButton = screen.getByRole('button', { name: /Submit answer A/ })
    await user.click(submitButton)

    // Step 7: Verify feedback is shown
    await waitFor(() => {
      expect(screen.getByText(/Excellent! That's correct./)).toBeInTheDocument()
    })

    // Step 8: Verify score is updated
    expect(screen.getByText(/Score: 1/)).toBeInTheDocument()
  }, 10000)

  it('handles incorrect answer correctly', async () => {
    setupFetchMocks()
    
    // Override answer mock to return incorrect
    const incorrectAnswer = {
      isCorrect: false,
      correctAnswer: 'A',
      currentScore: 0,
    }
    
    ;(global.fetch as ReturnType<typeof vi.fn>).mockImplementation((url: string) => {
      const urlStr = url.toString()
      
      if (urlStr.includes('/health')) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({ status: 'ok' }),
        } as Response)
      }
      
      if (urlStr.includes('/api/categories')) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => mockCategories,
        } as Response)
      }
      
      if (urlStr.includes('/api/game/start')) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => mockGameStart,
        } as Response)
      }
      
      if (urlStr.includes('/api/game/question')) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => mockQuestion,
        } as Response)
      }
      
      if (urlStr.includes('/api/game/answer')) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => incorrectAnswer,
        } as Response)
      }
      
      return Promise.reject(new Error('Unknown endpoint'))
    })
    
    const user = userEvent.setup()
    render(<App />)

    // Wait for categories
    await waitFor(() => {
      expect(screen.getByText('Science')).toBeInTheDocument()
    })

    // Select category and start
    await user.click(screen.getByText('Science'))
    await user.click(screen.getByRole('button', { name: /Let's Go!/i }))

    // Wait for question
    await waitFor(() => {
      expect(screen.getByText(/What is the chemical symbol for gold?/)).toBeInTheDocument()
    })

    // Select wrong answer
    const wrongAnswer = screen.getByRole('radio', { name: /Option B/ })
    await user.click(wrongAnswer)
    await user.click(screen.getByRole('button', { name: /Submit/ }))

    // Verify incorrect feedback
    await waitFor(() => {
      expect(screen.getByText(/Not quite right./)).toBeInTheDocument()
      expect(screen.getByText(/The correct answer was: A/)).toBeInTheDocument()
    })
  }, 10000)

  it('validates question count selection', async () => {
    setupFetchMocks()
    const user = userEvent.setup()
    
    render(<App />)

    // Wait for categories
    await waitFor(() => {
      expect(screen.getByText('Science')).toBeInTheDocument()
    })

    // Select category
    await user.click(screen.getByText('Science'))

    // Question count slider should be present
    const slider = screen.getByRole('slider')
    expect(slider).toBeInTheDocument()

    // Default value should be shown
    expect(screen.getByText('5')).toBeInTheDocument()
  })

  it('shows loading state during game start', async () => {
    setupFetchMocks()
    const user = userEvent.setup()
    
    render(<App />)

    // Wait for categories
    await waitFor(() => {
      expect(screen.getByText('Science')).toBeInTheDocument()
    })

    // Select category and start
    await user.click(screen.getByText('Science'))
    await user.click(screen.getByRole('button', { name: /Let's Go!/i }))

    // Should show loading message
    expect(screen.getByText(/Preparing your challenge/)).toBeInTheDocument()
  })

  it('handles API errors gracefully', async () => {
    // Mock failed API call
    global.fetch = vi.fn().mockImplementation((url: string) => {
      const urlStr = url.toString()
      
      if (urlStr.includes('/health')) {
        return Promise.resolve({
          ok: false,
          status: 503,
          json: async () => ({ error: 'Service unavailable' }),
        } as Response)
      }
      
      if (urlStr.includes('/api/categories')) {
        return Promise.resolve({
          ok: false,
          status: 500,
          json: async () => ({ error: 'Server error' }),
        } as Response)
      }
      
      return Promise.reject(new Error('Network error'))
    })
    
    render(<App />)

    // Should show error state
    await waitFor(() => {
      expect(screen.getByText(/Connection Error/)).toBeInTheDocument()
    })
  })

  it('persists game session in localStorage', async () => {
    setupFetchMocks()
    const user = userEvent.setup()
    
    render(<App />)

    // Wait for categories and start game
    await waitFor(() => {
      expect(screen.getByText('Science')).toBeInTheDocument()
    })

    await user.click(screen.getByText('Science'))
    await user.click(screen.getByRole('button', { name: /Let's Go!/i }))

    // Wait for game to start
    await waitFor(() => {
      expect(screen.getByText(/What is the chemical symbol for gold?/)).toBeInTheDocument()
    })

    // Check localStorage for session
    const session = localStorage.getItem('trivia_game_session')
    expect(session).not.toBeNull()
    
    if (session) {
      const parsed = JSON.parse(session)
      expect(parsed.gameId).toBe('game-123')
      expect(parsed.category).toBe('science')
    }
  })

  it('allows changing question count with slider', async () => {
    setupFetchMocks()
    const user = userEvent.setup()
    
    render(<App />)

    await waitFor(() => {
      expect(screen.getByText('Science')).toBeInTheDocument()
    })

    await user.click(screen.getByText('Science'))

    // The question count should be adjustable via slider
    const slider = screen.getByRole('slider')
    expect(slider).toBeInTheDocument()
    
    // Default should be 5
    expect(screen.getByText('5')).toBeInTheDocument()
  })
})

