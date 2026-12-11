import { normalizeAnswer } from '../../utils/normalizeAnswer.js'
import { advanceRetrySession, recordRetryAnswer } from '../study/retrySession.js'

export function writingReducer(state, action) {
  switch (action.type) {
    case 'reset': return action.session
    case 'answer': {
      if (state.answered) return state
      const correct = normalizeAnswer(action.answer) === normalizeAnswer(action.term)
      return { ...recordRetryAnswer(state, correct), answer: action.answer, answered: true, wasCorrect: correct }
    }
    case 'next': return state.answered
      ? { ...advanceRetrySession(state), answer: '', answered: false, wasCorrect: false }
      : state
    default: return state
  }
}
