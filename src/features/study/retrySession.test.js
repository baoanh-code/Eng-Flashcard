import { describe, expect, it } from 'vitest'
import { advanceRetrySession, createRetrySession, getRetrySessionMetrics, getRetrySessionProgress, recordRetryAnswer } from './retrySession.js'

const records = Array.from({ length: 10 }, (_, index) => ({ id: String(index) }))

function answerAndAdvance(state, correct = true) {
  return advanceRetrySession(recordRetryAnswer(state, correct))
}

describe('delayed retry session', () => {
  it('retries the first failure after three other answered prompts', () => {
    let state = createRetrySession(records)
    state = answerAndAdvance(state, false)
    expect(state.currentRecord.id).toBe('1')
    state = answerAndAdvance(state)
    state = answerAndAdvance(state)
    expect(state.currentRecord.id).toBe('3')
    state = answerAndAdvance(state)
    expect(state.currentRecord.id).toBe('0')
    expect(state.currentIsRetry).toBe(true)
  })

  it('retries a second failure after five other answered prompts', () => {
    let state = createRetrySession(records)
    state = answerAndAdvance(state, false)
    state = answerAndAdvance(state)
    state = answerAndAdvance(state)
    state = answerAndAdvance(state)
    expect(state.currentRecord.id).toBe('0')
    state = answerAndAdvance(state, false)
    for (let index = 0; index < 4; index += 1) state = answerAndAdvance(state)
    expect(state.currentRecord.id).toBe('8')
    state = answerAndAdvance(state)
    expect(state.currentRecord.id).toBe('0')
    expect(state.currentIsRetry).toBe(true)
  })

  it('marks the third failure for review without scheduling an infinite retry', () => {
    let state = createRetrySession(records)
    state = answerAndAdvance(state, false)
    state = answerAndAdvance(state)
    state = answerAndAdvance(state)
    state = answerAndAdvance(state)
    state = answerAndAdvance(state, false)
    for (let index = 0; index < 5; index += 1) state = answerAndAdvance(state)
    expect(state.currentRecord.id).toBe('0')
    state = recordRetryAnswer(state, false)
    expect(state.needsReviewIds).toEqual(['0'])
    expect(state.scheduledRetries).toEqual([])
  })

  it('resolves a successful retry while preserving the first-attempt mistake', () => {
    let state = createRetrySession(records.slice(0, 4))
    state = answerAndAdvance(state, false)
    state = answerAndAdvance(state)
    state = answerAndAdvance(state)
    state = answerAndAdvance(state)
    expect(state.currentRecord.id).toBe('0')
    state = recordRetryAnswer(state, true)
    expect(getRetrySessionMetrics(state)).toMatchObject({ firstAttemptIncorrect: 1, recovered: 1, needsReview: 0 })
    expect(state.scheduledRetries).toEqual([])
  })

  it('flushes a pending retry safely when the primary queue is exhausted', () => {
    let state = createRetrySession(records.slice(0, 2))
    state = answerAndAdvance(state, false)
    state = answerAndAdvance(state)
    expect(state.currentRecord.id).toBe('0')
    expect(state.currentIsRetry).toBe(true)
  })

  it('keeps multiple pending retries unique and resumes every primary prompt', () => {
    let state = createRetrySession(records.slice(0, 6))
    state = answerAndAdvance(state, false)
    state = answerAndAdvance(state, false)
    expect(state.scheduledRetries.map((entry) => entry.record.id)).toEqual(['0', '1'])
    state = answerAndAdvance(state)
    state = answerAndAdvance(state)
    expect(state.currentRecord.id).toBe('0')
    state = answerAndAdvance(state)
    expect(state.currentRecord.id).toBe('1')
    state = answerAndAdvance(state)
    expect(state.currentRecord.id).toBe('4')
    state = answerAndAdvance(state)
    state = answerAndAdvance(state)
    expect(state.complete).toBe(true)
    expect(state.scheduledRetries).toEqual([])
    expect([...state.firstAttemptCorrectIds, ...state.firstAttemptIncorrectIds].sort()).toEqual(['0', '1', '2', '3', '4', '5'])
  })

  it('does not advance the visible progress counter until feedback is dismissed', () => {
    let state = createRetrySession(records.slice(0, 3))
    expect(getRetrySessionProgress(state, false)).toEqual({ current: 1, total: 3 })
    state = recordRetryAnswer(state, false)
    expect(getRetrySessionProgress(state, true)).toEqual({ current: 1, total: 3 })
    state = advanceRetrySession(state)
    expect(getRetrySessionProgress(state, false)).toEqual({ current: 2, total: 3 })
  })
})
