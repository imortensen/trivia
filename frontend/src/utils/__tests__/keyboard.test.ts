import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import {
  isFocusable,
  getFocusableElements,
  isActivationKey,
  handleArrowNavigation,
  announceToScreenReader,
} from '../keyboard'

describe('Keyboard utilities', () => {
  describe('isFocusable', () => {
    it('returns true for button', () => {
      const button = document.createElement('button')
      expect(isFocusable(button)).toBe(true)
    })

    it('returns true for link with href', () => {
      const link = document.createElement('a')
      link.href = '#'
      expect(isFocusable(link)).toBe(true)
    })

    it('returns false for disabled button', () => {
      const button = document.createElement('button')
      button.disabled = true
      expect(isFocusable(button)).toBe(false)
    })

    it('returns true for input', () => {
      const input = document.createElement('input')
      expect(isFocusable(input)).toBe(true)
    })

    it('returns false for disabled input', () => {
      const input = document.createElement('input')
      input.disabled = true
      expect(isFocusable(input)).toBe(false)
    })

    it('returns true for element with tabindex', () => {
      const div = document.createElement('div')
      div.setAttribute('tabindex', '0')
      expect(isFocusable(div)).toBe(true)
    })

    it('returns false for element with tabindex -1', () => {
      const div = document.createElement('div')
      div.setAttribute('tabindex', '-1')
      expect(isFocusable(div)).toBe(false)
    })
  })

  describe('getFocusableElements', () => {
    let container: HTMLElement

    beforeEach(() => {
      container = document.createElement('div')
    })

    it('finds all focusable elements', () => {
      container.innerHTML = `
        <button>Button 1</button>
        <a href="#">Link</a>
        <input type="text" />
        <button>Button 2</button>
      `
      
      const elements = getFocusableElements(container)
      expect(elements).toHaveLength(4)
    })

    it('excludes disabled elements', () => {
      container.innerHTML = `
        <button>Enabled</button>
        <button disabled>Disabled</button>
        <input type="text" />
        <input type="text" disabled />
      `
      
      const elements = getFocusableElements(container)
      expect(elements).toHaveLength(2)
    })

    it('returns empty array when no focusable elements', () => {
      container.innerHTML = `
        <div>Text</div>
        <span>More text</span>
      `
      
      const elements = getFocusableElements(container)
      expect(elements).toHaveLength(0)
    })
  })

  describe('isActivationKey', () => {
    it('returns true for Enter key', () => {
      const event = new KeyboardEvent('keydown', { key: 'Enter' }) as unknown as React.KeyboardEvent
      expect(isActivationKey(event)).toBe(true)
    })

    it('returns true for Space key', () => {
      const event = new KeyboardEvent('keydown', { key: ' ' }) as unknown as React.KeyboardEvent
      expect(isActivationKey(event)).toBe(true)
    })

    it('returns false for other keys', () => {
      const event = new KeyboardEvent('keydown', { key: 'a' }) as unknown as React.KeyboardEvent
      expect(isActivationKey(event)).toBe(false)
    })
  })

  describe('handleArrowNavigation', () => {
    it('navigates down on ArrowDown', () => {
      const onNavigate = vi.fn()
      const event = {
        key: 'ArrowDown',
        preventDefault: vi.fn(),
      } as unknown as React.KeyboardEvent
      
      handleArrowNavigation(event, 0, 4, onNavigate, true)
      
      expect(event.preventDefault).toHaveBeenCalled()
      expect(onNavigate).toHaveBeenCalledWith(1)
    })

    it('navigates up on ArrowUp', () => {
      const onNavigate = vi.fn()
      const event = {
        key: 'ArrowUp',
        preventDefault: vi.fn(),
      } as unknown as React.KeyboardEvent
      
      handleArrowNavigation(event, 2, 4, onNavigate, true)
      
      expect(event.preventDefault).toHaveBeenCalled()
      expect(onNavigate).toHaveBeenCalledWith(1)
    })

    it('wraps to last item when pressing up at first item', () => {
      const onNavigate = vi.fn()
      const event = {
        key: 'ArrowUp',
        preventDefault: vi.fn(),
      } as unknown as React.KeyboardEvent
      
      handleArrowNavigation(event, 0, 4, onNavigate, true)
      
      expect(onNavigate).toHaveBeenCalledWith(3)
    })

    it('wraps to first item when pressing down at last item', () => {
      const onNavigate = vi.fn()
      const event = {
        key: 'ArrowDown',
        preventDefault: vi.fn(),
      } as unknown as React.KeyboardEvent
      
      handleArrowNavigation(event, 3, 4, onNavigate, true)
      
      expect(onNavigate).toHaveBeenCalledWith(0)
    })

    it('navigates to first item on Home key', () => {
      const onNavigate = vi.fn()
      const event = {
        key: 'Home',
        preventDefault: vi.fn(),
      } as unknown as React.KeyboardEvent
      
      handleArrowNavigation(event, 2, 4, onNavigate, true)
      
      expect(onNavigate).toHaveBeenCalledWith(0)
    })

    it('navigates to last item on End key', () => {
      const onNavigate = vi.fn()
      const event = {
        key: 'End',
        preventDefault: vi.fn(),
      } as unknown as React.KeyboardEvent
      
      handleArrowNavigation(event, 0, 4, onNavigate, true)
      
      expect(onNavigate).toHaveBeenCalledWith(3)
    })

    it('uses horizontal keys when vertical is false', () => {
      const onNavigate = vi.fn()
      const event = {
        key: 'ArrowRight',
        preventDefault: vi.fn(),
      } as unknown as React.KeyboardEvent
      
      handleArrowNavigation(event, 0, 4, onNavigate, false)
      
      expect(onNavigate).toHaveBeenCalledWith(1)
    })

    it('does not navigate on unrelated keys', () => {
      const onNavigate = vi.fn()
      const event = {
        key: 'a',
        preventDefault: vi.fn(),
      } as unknown as React.KeyboardEvent
      
      handleArrowNavigation(event, 0, 4, onNavigate, true)
      
      expect(onNavigate).not.toHaveBeenCalled()
      expect(event.preventDefault).not.toHaveBeenCalled()
    })
  })

  describe('announceToScreenReader', () => {
    beforeEach(() => {
      document.body.innerHTML = ''
    })

    afterEach(() => {
      document.body.innerHTML = ''
    })

    it('creates announcement element with message', () => {
      announceToScreenReader('Test message', 'polite')
      
      const announcement = document.querySelector('[role="status"]')
      expect(announcement).not.toBeNull()
      expect(announcement?.textContent).toBe('Test message')
    })

    it('sets aria-live to polite', () => {
      announceToScreenReader('Test', 'polite')
      
      const announcement = document.querySelector('[role="status"]')
      expect(announcement?.getAttribute('aria-live')).toBe('polite')
    })

    it('sets aria-live to assertive', () => {
      announceToScreenReader('Test', 'assertive')
      
      const announcement = document.querySelector('[role="status"]')
      expect(announcement?.getAttribute('aria-live')).toBe('assertive')
    })

    it('removes announcement after timeout', async () => {
      vi.useFakeTimers()
      
      announceToScreenReader('Test', 'polite')
      expect(document.querySelector('[role="status"]')).not.toBeNull()
      
      vi.advanceTimersByTime(1000)
      expect(document.querySelector('[role="status"]')).toBeNull()
      
      vi.useRealTimers()
    })
  })
})

