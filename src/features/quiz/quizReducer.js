import { advanceRetrySession, recordRetryAnswer } from '../study/retrySession.js'

export function quizReducer(state, action) {
  switch (action.type) {
    case 'reset': return action.session
    case 'answer': {
      if (state.selectedId) return state
      const correct = action.id === action.correctId
      const next = recordRetryAnswer(state, correct)
      const distractorUsage = { ...state.distractorUsage }
      const distractorIds = action.distractorIds ?? []
      const optionIds = action.optionIds ?? []
      for (const id of distractorIds) distractorUsage[id] = (distractorUsage[id] ?? 0) + 1
      return {
        ...next,
        selectedId: action.id,
        wasCorrect: correct,
        distractorUsage,
        recentDistractorIds: distractorIds,
        previousOptionIdsByRecord: {
          ...state.previousOptionIdsByRecord,
          [state.currentRecord.id]: optionIds,
        },
      }
    }
    case 'next': {
      if (!state.selectedId) return state
      const next = advanceRetrySession(state)
      return {
        ...next,
        selectedId: null,
        wasCorrect: false,
        questionContext: {
          distractorUsage: state.distractorUsage,
          recentDistractorIds: state.recentDistractorIds,
          previousOptionIdsByRecord: state.previousOptionIdsByRecord,
        },
      }
    }
    default: return state
  }
}
