import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { RetrySessionSummary } from './RetrySessionSummary.jsx'

describe('RetrySessionSummary', () => {
  it('keeps first-attempt mistakes, recoveries, and needs-review outcomes separate', () => {
    const { container } = render(<RetrySessionSummary state={{
      records: Array.from({ length: 5 }),
      firstAttemptCorrectIds: ['a', 'b', 'c'],
      firstAttemptIncorrectIds: ['d', 'e'],
      recoveredIds: ['d'],
      needsReviewIds: ['e'],
    }} />)
    const summary = container.querySelector('dl')
    expect(summary).toHaveTextContent('Từ đã ôn5')
    expect(summary).toHaveTextContent('Đúng lần đầu3')
    expect(summary).toHaveTextContent('Sai lần đầu2')
    expect(summary).toHaveTextContent('Sửa đúng khi ôn lại1')
    expect(summary).toHaveTextContent('Còn cần ôn1')
  })
})
