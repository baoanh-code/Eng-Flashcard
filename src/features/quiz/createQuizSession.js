import { createRetrySession } from '../study/retrySession.js'

export function createQuizSession(records, order = 'original', random = Math.random) {
  return {
    ...createRetrySession(records, order, random),
    selectedId: null,
    wasCorrect: false,
    distractorUsage: {},
    recentDistractorIds: [],
    previousOptionIdsByRecord: {},
    questionContext: {
      distractorUsage: {},
      recentDistractorIds: [],
      previousOptionIdsByRecord: {},
    },
  }
}
