import { createRetrySession } from '../study/retrySession.js'

export function createWritingSession(records, order = 'original', random = Math.random) {
  return {
    ...createRetrySession(records, order, random),
    answer: '',
    answered: false,
    wasCorrect: false,
  }
}
