import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import {
  validateCategory,
  validateQuestionCount,
  validateGameId,
  validateAnswer,
  validateRequired,
  validateGameSetup,
  SessionManager,
} from '../validation'

describe('Validation utilities', () => {
  describe('validateCategory', () => {
    it('validates valid category', () => {
      const result = validateCategory('science')
      expect(result.isValid).toBe(true)
      expect(result.error).toBeUndefined()
    })

    it('rejects empty string', () => {
      const result = validateCategory('')
      expect(result.isValid).toBe(false)
      expect(result.error).toBe('Please select a category')
    })

    it('rejects whitespace only', () => {
      const result = validateCategory('   ')
      expect(result.isValid).toBe(false)
      expect(result.error).toBe('Please select a category')
    })

    it('rejects null', () => {
      const result = validateCategory(null)
      expect(result.isValid).toBe(false)
      expect(result.error).toBe('Please select a category')
    })

    it('rejects undefined', () => {
      const result = validateCategory(undefined)
      expect(result.isValid).toBe(false)
      expect(result.error).toBe('Please select a category')
    })
  })

  describe('validateQuestionCount', () => {
    it('validates valid number', () => {
      const result = validateQuestionCount(5)
      expect(result.isValid).toBe(true)
      expect(result.error).toBeUndefined()
    })

    it('validates valid number as string', () => {
      const result = validateQuestionCount('10')
      expect(result.isValid).toBe(true)
      expect(result.error).toBeUndefined()
    })

    it('validates minimum value (1)', () => {
      const result = validateQuestionCount(1)
      expect(result.isValid).toBe(true)
    })

    it('validates maximum value (20)', () => {
      const result = validateQuestionCount(20)
      expect(result.isValid).toBe(true)
    })

    it('rejects less than 1', () => {
      const result = validateQuestionCount(0)
      expect(result.isValid).toBe(false)
      expect(result.error).toBe('Question count must be at least 1')
    })

    it('rejects negative numbers', () => {
      const result = validateQuestionCount(-5)
      expect(result.isValid).toBe(false)
      expect(result.error).toBe('Question count must be at least 1')
    })

    it('rejects greater than 20', () => {
      const result = validateQuestionCount(21)
      expect(result.isValid).toBe(false)
      expect(result.error).toBe('Question count cannot exceed 20')
    })

    it('rejects non-numeric string', () => {
      const result = validateQuestionCount('abc')
      expect(result.isValid).toBe(false)
      expect(result.error).toBe('Question count must be a number')
    })
  })

  describe('validateGameId', () => {
    it('validates valid game ID', () => {
      const result = validateGameId('game-123')
      expect(result.isValid).toBe(true)
      expect(result.error).toBeUndefined()
    })

    it('rejects empty string', () => {
      const result = validateGameId('')
      expect(result.isValid).toBe(false)
      expect(result.error).toContain('Invalid game session')
    })

    it('rejects null', () => {
      const result = validateGameId(null)
      expect(result.isValid).toBe(false)
    })

    it('rejects undefined', () => {
      const result = validateGameId(undefined)
      expect(result.isValid).toBe(false)
    })
  })

  describe('validateAnswer', () => {
    it('validates answer A', () => {
      const result = validateAnswer('A')
      expect(result.isValid).toBe(true)
    })

    it('validates answer B', () => {
      const result = validateAnswer('B')
      expect(result.isValid).toBe(true)
    })

    it('validates answer C', () => {
      const result = validateAnswer('C')
      expect(result.isValid).toBe(true)
    })

    it('validates answer D', () => {
      const result = validateAnswer('D')
      expect(result.isValid).toBe(true)
    })

    it('validates lowercase answers', () => {
      expect(validateAnswer('a').isValid).toBe(true)
      expect(validateAnswer('b').isValid).toBe(true)
      expect(validateAnswer('c').isValid).toBe(true)
      expect(validateAnswer('d').isValid).toBe(true)
    })

    it('rejects invalid answer letter', () => {
      const result = validateAnswer('E')
      expect(result.isValid).toBe(false)
      expect(result.error).toContain('valid answer')
    })

    it('rejects empty string', () => {
      const result = validateAnswer('')
      expect(result.isValid).toBe(false)
    })

    it('rejects null', () => {
      const result = validateAnswer(null)
      expect(result.isValid).toBe(false)
    })
  })

  describe('validateRequired', () => {
    it('validates non-empty value', () => {
      const result = validateRequired('value')
      expect(result.isValid).toBe(true)
    })

    it('rejects empty string', () => {
      const result = validateRequired('')
      expect(result.isValid).toBe(false)
      expect(result.error).toBe('This field is required')
    })

    it('uses custom field name in error', () => {
      const result = validateRequired('', 'Username')
      expect(result.error).toBe('Username is required')
    })

    it('rejects null', () => {
      const result = validateRequired(null)
      expect(result.isValid).toBe(false)
    })

    it('rejects undefined', () => {
      const result = validateRequired(undefined)
      expect(result.isValid).toBe(false)
    })
  })

  describe('validateGameSetup', () => {
    it('validates valid setup', () => {
      const result = validateGameSetup('science', 10)
      expect(result.isValid).toBe(true)
    })

    it('returns category error first', () => {
      const result = validateGameSetup('', 10)
      expect(result.isValid).toBe(false)
      expect(result.error).toContain('category')
    })

    it('returns question count error when category is valid', () => {
      const result = validateGameSetup('science', 0)
      expect(result.isValid).toBe(false)
      expect(result.error).toContain('at least 1')
    })

    it('returns error when both are invalid', () => {
      const result = validateGameSetup('', 0)
      expect(result.isValid).toBe(false)
    })
  })
})

describe('SessionManager', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  describe('setSession', () => {
    it('stores session in localStorage', () => {
      SessionManager.setSession('game-123', 'science', 10)
      const stored = localStorage.getItem('trivia_game_session')
      expect(stored).not.toBeNull()
      
      const parsed = JSON.parse(stored!)
      expect(parsed.gameId).toBe('game-123')
      expect(parsed.category).toBe('science')
      expect(parsed.totalQuestions).toBe(10)
      expect(parsed.timestamp).toBeDefined()
    })
  })

  describe('getSession', () => {
    it('retrieves valid session', () => {
      SessionManager.setSession('game-123', 'science', 10)
      const session = SessionManager.getSession()
      
      expect(session).not.toBeNull()
      expect(session?.gameId).toBe('game-123')
      expect(session?.category).toBe('science')
      expect(session?.totalQuestions).toBe(10)
    })

    it('returns null when no session exists', () => {
      const session = SessionManager.getSession()
      expect(session).toBeNull()
    })

    it('returns null for expired session', () => {
      SessionManager.setSession('game-123', 'science', 10)
      
      // Advance time by 31 minutes (session timeout is 30 minutes)
      vi.advanceTimersByTime(31 * 60 * 1000)
      
      const session = SessionManager.getSession()
      expect(session).toBeNull()
    })

    it('clears session when expired', () => {
      SessionManager.setSession('game-123', 'science', 10)
      vi.advanceTimersByTime(31 * 60 * 1000)
      
      SessionManager.getSession()
      
      const stored = localStorage.getItem('trivia_game_session')
      expect(stored).toBeNull()
    })

    it('handles invalid JSON gracefully', () => {
      localStorage.setItem('trivia_game_session', 'invalid json')
      const session = SessionManager.getSession()
      expect(session).toBeNull()
    })
  })

  describe('isSessionExpired', () => {
    it('returns false for valid session', () => {
      SessionManager.setSession('game-123', 'science', 10)
      expect(SessionManager.isSessionExpired()).toBe(false)
    })

    it('returns true when no session exists', () => {
      expect(SessionManager.isSessionExpired()).toBe(true)
    })

    it('returns true for expired session', () => {
      SessionManager.setSession('game-123', 'science', 10)
      vi.advanceTimersByTime(31 * 60 * 1000)
      expect(SessionManager.isSessionExpired()).toBe(true)
    })
  })

  describe('clearSession', () => {
    it('removes session from localStorage', () => {
      SessionManager.setSession('game-123', 'science', 10)
      SessionManager.clearSession()
      
      const stored = localStorage.getItem('trivia_game_session')
      expect(stored).toBeNull()
    })
  })

  describe('updateSessionTimestamp', () => {
    it('updates timestamp of existing session', () => {
      SessionManager.setSession('game-123', 'science', 10)
      const originalSession = SessionManager.getSession()
      
      vi.advanceTimersByTime(5 * 60 * 1000) // 5 minutes
      SessionManager.updateSessionTimestamp()
      
      const updatedSession = SessionManager.getSession()
      expect(updatedSession?.timestamp).toBeGreaterThan(originalSession!.timestamp)
    })

    it('does nothing when no session exists', () => {
      SessionManager.updateSessionTimestamp()
      const session = SessionManager.getSession()
      expect(session).toBeNull()
    })
  })
})

