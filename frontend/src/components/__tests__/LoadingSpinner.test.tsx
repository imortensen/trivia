import { describe, it, expect } from 'vitest'
import { render, screen } from '../../test/testUtils'
import LoadingSpinner from '../LoadingSpinner'

describe('LoadingSpinner', () => {
  it('renders with default props', () => {
    render(<LoadingSpinner />)
    expect(screen.getByText('Loading...')).toBeInTheDocument()
  })

  it('renders with custom message', () => {
    render(<LoadingSpinner message="Loading categories..." />)
    expect(screen.getByText('Loading categories...')).toBeInTheDocument()
  })

  it('does not render message when message is empty', () => {
    render(<LoadingSpinner message="" />)
    expect(screen.queryByText(/Loading/)).not.toBeInTheDocument()
  })

  it('applies fullScreen class when fullScreen is true', () => {
    const { container } = render(<LoadingSpinner fullScreen={true} />)
    const spinner = container.querySelector('.min-h-\\[500px\\]')
    expect(spinner).toBeInTheDocument()
  })

  it('does not apply fullScreen class when fullScreen is false', () => {
    const { container } = render(<LoadingSpinner fullScreen={false} />)
    const spinner = container.querySelector('.min-h-\\[500px\\]')
    expect(spinner).not.toBeInTheDocument()
  })

  it('renders loading dots', () => {
    const { container } = render(<LoadingSpinner />)
    const dots = container.querySelectorAll('.animate-bounce')
    expect(dots).toHaveLength(3)
  })

  it('renders with small size', () => {
    const { container } = render(<LoadingSpinner size="small" />)
    const spinner = container.querySelector('.h-8.w-8')
    expect(spinner).toBeInTheDocument()
  })

  it('renders with medium size', () => {
    const { container } = render(<LoadingSpinner size="medium" />)
    const spinner = container.querySelector('.h-16.w-16')
    expect(spinner).toBeInTheDocument()
  })

  it('renders with large size', () => {
    const { container } = render(<LoadingSpinner size="large" />)
    const spinner = container.querySelector('.h-24.w-24')
    expect(spinner).toBeInTheDocument()
  })
})

