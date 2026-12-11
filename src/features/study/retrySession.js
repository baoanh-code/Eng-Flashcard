import { createStudySessionRecords } from './createStudySessionRecords.js'

export const RETRY_DELAYS = Object.freeze({ 1: 3, 2: 5 })
export const MAX_INCORRECT_ATTEMPTS = 3

function appendUnique(items, id) {
  return items.includes(id) ? items : [...items, id]
}

export function createRetrySession(records, order = 'original', random = Math.random) {
  const orderedRecords = createStudySessionRecords(records, order, random)
  return {
    records: orderedRecords,
    currentRecord: orderedRecords[0] ?? null,
    currentIsRetry: false,
    currentSequence: 0,
    primaryIndex: orderedRecords.length ? 1 : 0,
    scheduledRetries: [],
    scheduleSequence: 0,
    incorrectAttempts: {},
    answeredCount: 0,
    firstAttemptCorrectIds: [],
    firstAttemptIncorrectIds: [],
    recoveredIds: [],
    needsReviewIds: [],
    complete: orderedRecords.length === 0,
  }
}

export function recordRetryAnswer(state, correct) {
  const record = state.currentRecord
  if (!record || state.complete) return state

  const answeredCount = state.answeredCount + 1
  let next = { ...state, answeredCount }

  if (state.currentIsRetry) {
    if (correct) next.recoveredIds = appendUnique(state.recoveredIds, record.id)
  } else if (correct) {
    next.firstAttemptCorrectIds = appendUnique(state.firstAttemptCorrectIds, record.id)
  } else {
    next.firstAttemptIncorrectIds = appendUnique(state.firstAttemptIncorrectIds, record.id)
  }

  if (correct) return next

  const failureCount = (state.incorrectAttempts[record.id] ?? 0) + 1
  next.incorrectAttempts = { ...state.incorrectAttempts, [record.id]: failureCount }

  if (failureCount >= MAX_INCORRECT_ATTEMPTS) {
    next.needsReviewIds = appendUnique(state.needsReviewIds, record.id)
    return next
  }

  const delay = RETRY_DELAYS[failureCount]
  const scheduledRetry = {
    record,
    dueAt: answeredCount + delay,
    sequence: state.scheduleSequence,
  }
  next.scheduledRetries = [...state.scheduledRetries, scheduledRetry]
  next.scheduleSequence = state.scheduleSequence + 1
  return next
}

function takeRetry(retries, predicate) {
  const candidates = retries.filter(predicate).sort((left, right) => left.dueAt - right.dueAt || left.sequence - right.sequence)
  const selected = candidates[0]
  if (!selected) return null
  return {
    selected,
    remaining: retries.filter((entry) => entry !== selected),
  }
}

export function advanceRetrySession(state) {
  if (state.complete) return state

  let retry = takeRetry(state.scheduledRetries, (entry) => entry.dueAt <= state.answeredCount)
  if (retry) {
    return {
      ...state,
      currentRecord: retry.selected.record,
      currentIsRetry: true,
      currentSequence: state.currentSequence + 1,
      scheduledRetries: retry.remaining,
    }
  }

  if (state.primaryIndex < state.records.length) {
    return {
      ...state,
      currentRecord: state.records[state.primaryIndex],
      currentIsRetry: false,
      currentSequence: state.currentSequence + 1,
      primaryIndex: state.primaryIndex + 1,
    }
  }

  // Once primary prompts are exhausted, flush the earliest pending retry even
  // when its ideal spacing cannot be reached. This prevents a deadlocked session.
  retry = takeRetry(state.scheduledRetries, () => true)
  if (retry) {
    return {
      ...state,
      currentRecord: retry.selected.record,
      currentIsRetry: true,
      currentSequence: state.currentSequence + 1,
      scheduledRetries: retry.remaining,
    }
  }

  return { ...state, currentRecord: null, complete: true }
}

export function getRetrySessionProgress(state, answered = false) {
  const reviewed = state.firstAttemptCorrectIds.length + state.firstAttemptIncorrectIds.length
  const total = state.records.length
  return {
    current: total === 0 ? 0 : Math.min(total, reviewed + Number(!answered && !state.currentIsRetry && !state.complete)),
    total,
  }
}

export function getRetrySessionMetrics(state) {
  return {
    total: state.records.length,
    firstAttemptCorrect: state.firstAttemptCorrectIds.length,
    firstAttemptIncorrect: state.firstAttemptIncorrectIds.length,
    recovered: state.recoveredIds.length,
    needsReview: state.needsReviewIds.length,
  }
}
