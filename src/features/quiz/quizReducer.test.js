import { describe, expect, it } from 'vitest'
import { createQuizSession } from './createQuizSession.js'
import { quizReducer } from './quizReducer.js'

const records = Array.from({ length: 10 }, (_, index) => ({ id: String(index), definition: `definition ${index}` }))

function answer(state, correct) {
  return quizReducer(state, {
    type: 'answer',
    id: correct ? state.currentRecord.id : 'wrong',
    correctId: state.currentRecord.id,
    distractorIds: ['d1', 'd2', 'd3'],
    optionIds: [state.currentRecord.id, 'd1', 'd2', 'd3'],
  })
}

function next(state) {
  return quizReducer(state, { type: 'next' })
}

function answerAndNext(state, correct = true) {
  return next(answer(state, correct))
}

describe('quizReducer retries', () => {
  it('uses the shared three-then-five spacing and stops after the third failure', () => {
    let state = createQuizSession(records)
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

  it('resolves a successful retry while retaining first-attempt metrics', () => {
    let state = createQuizSession(records.slice(0, 4))
    state = answerAndNext(state, false)
    state = answerAndNext(state)
    state = answerAndNext(state)
    state = answerAndNext(state)
    state = answer(state, true)
    expect(state.firstAttemptIncorrectIds).toEqual(['0'])
    expect(state.recoveredIds).toEqual(['0'])
    expect(state.needsReviewIds).toEqual([])
  })
})
