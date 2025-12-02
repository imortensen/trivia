import { describe, it, expect } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { GameProvider, useGame } from '../GameContext'

describe('GameContext', () => {
  it('provides initial state', () => {
    const { result } = renderHook(() => useGame(), {
      wrapper: GameProvider,
    })

    expect(result.current.currentView).toBe('setup')
    expect(result.current.gameState.gameId).toBeNull()
    expect(result.current.gameState.currentScore).toBe(0)
    expect(result.current.gameState.totalQuestions).toBe(0)
    expect(result.current.isLoading).toBe(false)
    expect(result.current.error).toBeNull()
  })

  it('starts a game correctly', () => {
    const { result } = renderHook(() => useGame(), {
      wrapper: GameProvider,
    })

    act(() => {
      result.current.startGame('game-123', 'science', 10)
    })

    expect(result.current.currentView).toBe('game')
    expect(result.current.gameState.gameId).toBe('game-123')
    expect(result.current.gameState.category).toBe('science')
    expect(result.current.gameState.totalQuestions).toBe(10)
    expect(result.current.gameState.currentScore).toBe(0)
    expect(result.current.gameState.questionsAnswered).toBe(0)
  })

  it('updates score correctly', () => {
    const { result } = renderHook(() => useGame(), {
      wrapper: GameProvider,
    })

    act(() => {
      result.current.startGame('game-123', 'science', 10)
    })

    act(() => {
      result.current.updateScore(5)
    })

    expect(result.current.gameState.currentScore).toBe(5)
  })

  it('increments questions answered', () => {
    const { result } = renderHook(() => useGame(), {
      wrapper: GameProvider,
    })

    act(() => {
      result.current.startGame('game-123', 'science', 10)
    })

    act(() => {
      result.current.incrementQuestionsAnswered()
    })

    expect(result.current.gameState.questionsAnswered).toBe(1)

    act(() => {
      result.current.incrementQuestionsAnswered()
    })

    expect(result.current.gameState.questionsAnswered).toBe(2)
  })

  it('ends game and navigates to results', () => {
    const { result } = renderHook(() => useGame(), {
      wrapper: GameProvider,
    })

    act(() => {
      result.current.startGame('game-123', 'science', 10)
    })

    act(() => {
      result.current.endGame()
    })

    expect(result.current.currentView).toBe('results')
  })

  it('resets game to initial state', () => {
    const { result } = renderHook(() => useGame(), {
      wrapper: GameProvider,
    })

    act(() => {
      result.current.startGame('game-123', 'science', 10)
      result.current.updateScore(5)
      result.current.incrementQuestionsAnswered()
    })

    act(() => {
      result.current.resetGame()
    })

    expect(result.current.currentView).toBe('setup')
    expect(result.current.gameState.gameId).toBeNull()
    expect(result.current.gameState.currentScore).toBe(0)
    expect(result.current.gameState.questionsAnswered).toBe(0)
  })

  it('navigates to setup view', () => {
    const { result } = renderHook(() => useGame(), {
      wrapper: GameProvider,
    })

    act(() => {
      result.current.startGame('game-123', 'science', 10)
    })

    act(() => {
      result.current.navigateToSetup()
    })

    expect(result.current.currentView).toBe('setup')
    expect(result.current.gameState.gameId).toBeNull()
  })

  it('navigates to stats view', () => {
    const { result } = renderHook(() => useGame(), {
      wrapper: GameProvider,
    })

    act(() => {
      result.current.navigateToStats()
    })

    expect(result.current.currentView).toBe('stats')
  })

  it('sets loading state', () => {
    const { result } = renderHook(() => useGame(), {
      wrapper: GameProvider,
    })

    act(() => {
      result.current.setIsLoading(true)
    })

    expect(result.current.isLoading).toBe(true)

    act(() => {
      result.current.setIsLoading(false)
    })

    expect(result.current.isLoading).toBe(false)
  })

  it('sets and clears error', () => {
    const { result } = renderHook(() => useGame(), {
      wrapper: GameProvider,
    })

    act(() => {
      result.current.setError('Something went wrong')
    })

    expect(result.current.error).toBe('Something went wrong')

    act(() => {
      result.current.clearError()
    })

    expect(result.current.error).toBeNull()
  })

  it('computes isInGame correctly', () => {
    const { result } = renderHook(() => useGame(), {
      wrapper: GameProvider,
    })

    expect(result.current.isInGame).toBe(false)

    act(() => {
      result.current.startGame('game-123', 'science', 10)
    })

    expect(result.current.isInGame).toBe(true)

    act(() => {
      result.current.endGame()
    })

    expect(result.current.isInGame).toBe(false)
  })

  it('throws error when useGame is used outside provider', () => {
    expect(() => {
      renderHook(() => useGame())
    }).toThrow('useGame must be used within a GameProvider')
  })
})

