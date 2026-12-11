import { ArrowRight } from 'lucide-react'
import { useReducer } from 'react'
import { Button } from '../../components/ui/Button.jsx'
import { normalizeAnswer } from '../../utils/normalizeAnswer.js'
import { getRetrySessionProgress } from '../study/retrySession.js'
import { RetrySessionSummary } from '../study/RetrySessionSummary.jsx'
import { SessionProgress } from '../study/SessionProgress.jsx'
import { SessionSummary } from '../study/SessionSummary.jsx'
import { StudyOrderControl } from '../study/StudyOrderControl.jsx'
import { createWritingSession } from './createWritingSession.js'
import { WritingAnswerForm } from './WritingAnswerForm.jsx'
import { WritingFeedback } from './WritingFeedback.jsx'
import { writingReducer } from './writingReducer.js'

export function WritingMode({ levelId, onNeedsReview = () => {}, onOrderChange, order, records, sessionRandom = Math.random }) {
  const [state, dispatch] = useReducer(writingReducer, null, () => createWritingSession(records, order, sessionRandom))
  const record = state.currentRecord
  if (state.complete) return <SessionSummary levelId={levelId} onRestart={() => window.location.reload()}><RetrySessionSummary state={state} /></SessionSummary>
  const progress = getRetrySessionProgress(state, state.answered)
  function resetSession(nextOrder) {
    dispatch({ type: 'reset', session: createWritingSession(records, nextOrder, sessionRandom) })
  }
  function changeOrder(value) {
    onOrderChange(value)
    resetSession(value)
  }
  function answer(value) {
    const correct = normalizeAnswer(value) === normalizeAnswer(record.term)
    if (!correct && (state.incorrectAttempts[record.id] ?? 0) + 1 >= 3) onNeedsReview(record.id)
    dispatch({ type: 'answer', answer: value, term: record.term })
  }
  return <div className="mode-stack"><div className="session-toolbar"><SessionProgress current={progress.current} total={progress.total} /><StudyOrderControl value={order} onChange={changeOrder} onReshuffle={() => resetSession('random')} /></div><section className="question-card writing-exercise"><p className="exercise-label">Viết từ tiếng Anh</p><h2>{record.definition}</h2>{record.exampleTranslation ? <p className="prompt-support">{record.exampleTranslation}</p> : null}<WritingAnswerForm key={`${record.id}:${state.currentSequence}`} disabled={state.answered} onSubmit={answer} />{state.answered ? <WritingFeedback answer={state.answer} correct={state.wasCorrect} term={record.term} /> : null}</section>{state.answered ? <Button className="next-button" onClick={() => dispatch({ type: 'next' })}>Tiếp <ArrowRight aria-hidden="true" size={18} /></Button> : null}</div>
}
