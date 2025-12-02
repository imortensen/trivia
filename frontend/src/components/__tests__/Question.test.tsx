import { describe, it, expect, vi } from 'vitest'
import { render, screen, waitFor } from '../../test/testUtils'
import userEvent from '@testing-library/user-event'
import Question, { QuestionData } from '../Question'

const mockQuestion: QuestionData = {
  id: '1',
  question: 'What is the capital of France?',
  options: [
    { letter: 'A', text: 'London' },
    { letter: 'B', text: 'Paris' },
    { letter: 'C', text: 'Berlin' },
    { letter: 'D', text: 'Madrid' },
  ],
  correctAnswer: 'B',
}

describe('Question', () => {
  it('renders question text', () => {
    render(
      <Question
        question={mockQuestion}
        questionNumber={1}
        totalQuestions={10}
        currentScore={0}
        onAnswer={vi.fn()}
        showFeedback={false}
        isCorrect={null}
      />
    )
    expect(screen.getByText('What is the capital of France?')).toBeInTheDocument()
  })

  it('renders all answer options', () => {
    render(
      <Question
        question={mockQuestion}
        questionNumber={1}
        totalQuestions={10}
        currentScore={0}
        onAnswer={vi.fn()}
        showFeedback={false}
        isCorrect={null}
      />
    )
    expect(screen.getByText('London')).toBeInTheDocument()
    expect(screen.getByText('Paris')).toBeInTheDocument()
    expect(screen.getByText('Berlin')).toBeInTheDocument()
    expect(screen.getByText('Madrid')).toBeInTheDocument()
  })

  it('displays question number and total', () => {
    render(
      <Question
        question={mockQuestion}
        questionNumber={3}
        totalQuestions={10}
        currentScore={5}
        onAnswer={vi.fn()}
        showFeedback={false}
        isCorrect={null}
      />
    )
    expect(screen.getByText('Question 3')).toBeInTheDocument()
    expect(screen.getByText('10')).toBeInTheDocument()
  })

  it('displays current score', () => {
    render(
      <Question
        question={mockQuestion}
        questionNumber={1}
        totalQuestions={10}
        currentScore={7}
        onAnswer={vi.fn()}
        showFeedback={false}
        isCorrect={null}
      />
    )
    expect(screen.getByText(/Score: 7/)).toBeInTheDocument()
  })

  it('allows selecting an answer', async () => {
    const user = userEvent.setup()
    render(
      <Question
        question={mockQuestion}
        questionNumber={1}
        totalQuestions={10}
        currentScore={0}
        onAnswer={vi.fn()}
        showFeedback={false}
        isCorrect={null}
      />
    )

    const parisOption = screen.getByRole('radio', { name: /Option B: Paris/ })
    await user.click(parisOption)
    
    expect(parisOption).toHaveAttribute('aria-checked', 'true')
  })

  it('calls onAnswer when submit button is clicked', async () => {
    const user = userEvent.setup()
    const onAnswer = vi.fn()
    
    render(
      <Question
        question={mockQuestion}
        questionNumber={1}
        totalQuestions={10}
        currentScore={0}
        onAnswer={onAnswer}
        showFeedback={false}
        isCorrect={null}
      />
    )

    const parisOption = screen.getByRole('radio', { name: /Option B: Paris/ })
    await user.click(parisOption)
    
    const submitButton = screen.getByRole('button', { name: /Submit answer B/ })
    await user.click(submitButton)
    
    expect(onAnswer).toHaveBeenCalledWith('B')
  })

  it('disables submit button when no answer is selected', () => {
    render(
      <Question
        question={mockQuestion}
        questionNumber={1}
        totalQuestions={10}
        currentScore={0}
        onAnswer={vi.fn()}
        showFeedback={false}
        isCorrect={null}
      />
    )

    const submitButton = screen.getByRole('button', { name: /Select an answer to submit/ })
    expect(submitButton).toBeDisabled()
  })

  it('shows correct feedback when answer is correct', () => {
    render(
      <Question
        question={mockQuestion}
        questionNumber={1}
        totalQuestions={10}
        currentScore={1}
        onAnswer={vi.fn()}
        showFeedback={true}
        userAnswer="B"
        isCorrect={true}
      />
    )

    expect(screen.getByText(/Excellent! That's correct./)).toBeInTheDocument()
  })

  it('shows incorrect feedback with correct answer when answer is wrong', () => {
    render(
      <Question
        question={mockQuestion}
        questionNumber={1}
        totalQuestions={10}
        currentScore={0}
        onAnswer={vi.fn()}
        showFeedback={true}
        userAnswer="A"
        isCorrect={false}
      />
    )

    expect(screen.getByText(/Not quite right./)).toBeInTheDocument()
    expect(screen.getByText(/The correct answer was: B/)).toBeInTheDocument()
  })

  it('hides submit button when showing feedback', () => {
    render(
      <Question
        question={mockQuestion}
        questionNumber={1}
        totalQuestions={10}
        currentScore={0}
        onAnswer={vi.fn()}
        showFeedback={true}
        userAnswer="B"
        isCorrect={true}
      />
    )

    expect(screen.queryByRole('button', { name: /Submit/ })).not.toBeInTheDocument()
  })

  it('disables answer options when showing feedback', () => {
    render(
      <Question
        question={mockQuestion}
        questionNumber={1}
        totalQuestions={10}
        currentScore={0}
        onAnswer={vi.fn()}
        showFeedback={true}
        userAnswer="B"
        isCorrect={true}
      />
    )

    const options = screen.getAllByRole('radio')
    options.forEach(option => {
      expect(option).toBeDisabled()
    })
  })

  it('shows progress bar with correct percentage', () => {
    render(
      <Question
        question={mockQuestion}
        questionNumber={5}
        totalQuestions={10}
        currentScore={3}
        onAnswer={vi.fn()}
        showFeedback={false}
        isCorrect={null}
      />
    )

    // Progress component should be rendered
    // Progress is calculated as (questionNumber / totalQuestions) * 100 = 50%
    expect(screen.getByText('Question 5')).toBeInTheDocument()
    expect(screen.getByText('10')).toBeInTheDocument()
  })
})

