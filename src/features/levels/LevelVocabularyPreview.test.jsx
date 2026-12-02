import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { LevelVocabularyPreview } from './LevelVocabularyPreview.jsx'

describe('LevelVocabularyPreview', () => {
  it('renders the supplied preview words directly', () => {
    const records = Array.from({ length: 8 }, (_, index) => ({ id: String(index), term: `term ${index}`, definition: `nghĩa ${index}` }))
    render(<LevelVocabularyPreview records={records} total={890} />)
    expect(screen.getAllByRole('listitem')).toHaveLength(8)
    expect(screen.getByText('890 từ')).toBeInTheDocument()
  })
})
