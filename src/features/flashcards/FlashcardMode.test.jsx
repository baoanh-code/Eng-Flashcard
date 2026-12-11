import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { FlashcardMode } from './FlashcardMode.jsx'

const records = [
  { id: 'a1-a', term: 'apple', definition: 'táo', level: 'a1' },
  { id: 'a1-b', term: 'book', definition: 'sách', level: 'a1' },
]

function renderMode(props = {}) {
  const onClassify = vi.fn()
  render(<MemoryRouter><FlashcardMode levelId="a1" records={records} order="original" onClassify={onClassify} onOrderChange={vi.fn()} {...props} /></MemoryRouter>)
  return onClassify
}

describe('FlashcardMode classification', () => {
  it('saves learned and auto-advances exactly once', () => {
    const onClassify = renderMode()
    fireEvent.click(screen.getByRole('button', { name: 'Đã biết' }))
    expect(onClassify).toHaveBeenCalledOnce()
    expect(onClassify).toHaveBeenCalledWith('a1-a', 'learned')
    expect(screen.getByText('book')).toBeInTheDocument()
  })

  it('saves needs-review and auto-advances', () => {
    const onClassify = renderMode()
    fireEvent.click(screen.getByRole('button', { name: 'Cần ôn' }))
    expect(onClassify).toHaveBeenCalledWith('a1-a', 'review')
    expect(screen.getByText('book')).toBeInTheDocument()
  })

  it('removes a learned card from a needs-review session without skipping the next card', () => {
    const onClassify = renderMode({ removeLearnedCards: true })
    fireEvent.click(screen.getByRole('button', { name: 'Đã biết' }))
    expect(onClassify).toHaveBeenCalledWith('a1-a', 'learned')
    expect(screen.getByText('book')).toBeInTheDocument()
  })
})
