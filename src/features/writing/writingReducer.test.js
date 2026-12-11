import { describe, expect, it } from 'vitest'
import { createWritingSession } from './createWritingSession.js'
import { writingReducer } from './writingReducer.js'

const records = Array.from({ length: 10 }, (_, index) => ({ id: String(index), term: `word${index}` }))

function answer(state, correct) {
  return writingReducer(state, {
    type: 'answer',
    answer: correct ? state.currentRecord.term : 'wrong',
    term: state.currentRecord.term,
  })
}

function answerAndNext(state, correct = true) {
  return writingReducer(answer(state, correct), { type: 'next' })
}

describe('writingReducer', () => {
  it('accepts case and whitespace but rejects spelling differences', () => {
    const initial = createWritingSession([{ id: 'a', term: 'hello' }])
    expect(writingReducer(initial, { type: 'answer', answer: '  HELLO ', term: 'hello' }).wasCorrect).toBe(true)
    expect(writingReducer(initial, { type: 'answer', answer: 'helo', term: 'hello' }).wasCorrect).toBe(false)
  })

  it('retries after three then five other prompts and marks the third failure for review', () => {
    let state = createWritingSession(records)
    state = answerAndNext(state, false)
    state = answerAndNext(state)
    state = answerAndNext(state)
    state = answerAndNext(state)
    expect(state.currentRecord.id).toBe('0')
    state = answerAndNext(state, false)
    for (let index = 0; index < 5; index += 1) state = answerAndNext(state)
    expect(state.currentRecord.id).toBe('0')
    state = answer(state, false)
    expect(state.needsReviewIds).toEqual(['0'])
    expect(state.scheduledRetries).toEqual([])
  })

  it('resolves a successful retry for the session', () => {
    let state = createWritingSession(records.slice(0, 4))
    state = answerAndNext(state, false)
    state = answerAndNext(state)
    state = answerAndNext(state)
    state = answerAndNext(state)
    state = answer(state, true)
    expect(state.firstAttemptIncorrectIds).toEqual(['0'])
    expect(state.recoveredIds).toEqual(['0'])
  })
})
