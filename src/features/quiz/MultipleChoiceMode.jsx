import { ArrowRight } from 'lucide-react'
import { useMemo, useReducer } from 'react'
import { Button } from '../../components/ui/Button.jsx'
import { SessionProgress } from '../study/SessionProgress.jsx'
import { SessionSummary } from '../study/SessionSummary.jsx'
import { RetrySessionSummary } from '../study/RetrySessionSummary.jsx'
import { StudyOrderControl } from '../study/StudyOrderControl.jsx'
import { getRetrySessionProgress } from '../study/retrySession.js'
import { AnswerOption } from './AnswerOption.jsx'
import { createQuestion } from './createQuestion.js'
import { createQuizSession } from './createQuizSession.js'
import { quizReducer } from './quizReducer.js'

const EMPTY_IDS = Object.freeze([])

export function MultipleChoiceMode({ levelId, levelRecords = records, onNeedsReview = () => {}, onOrderChange, order, records, sessionRandom = Math.random }) {
  const [state, dispatch] = useReducer(quizReducer, null, () => createQuizSession(records, order, sessionRandom))
  const record = state.currentRecord
  const previousOptionIds = state.questionContext.previousOptionIdsByRecord[record?.id] ?? EMPTY_IDS
  const question = useMemo(() => record ? createQuestion(record, records, levelRecords, sessionRandom, {
    distractorUsage: state.questionContext.distractorUsage,
    recentDistractorIds: state.questionContext.recentDistractorIds,
    previousOptionIds,
  }) : null, [levelRecords, previousOptionIds, record, records, sessionRandom, state.questionContext.distractorUsage, state.questionContext.recentDistractorIds])
  if (state.complete) return <SessionSummary levelId={levelId} onRestart={() => window.location.reload()}><RetrySessionSummary state={state} /></SessionSummary>
  const answered = Boolean(state.selectedId)
  const progress = getRetrySessionProgress(state, answered)
  function resetSession(nextOrder) {
    dispatch({ type: 'reset', session: createQuizSession(records, nextOrder, sessionRandom) })
  }
  function changeOrder(value) {
    onOrderChange(value)
    resetSession(value)
  }
  function answer(id) {
    const correct = id === record.id
    if (!correct && (state.incorrectAttempts[record.id] ?? 0) + 1 >= 3) onNeedsReview(record.id)
    dispatch({
      type: 'answer',
      id,
      correctId: record.id,
      distractorIds: question.distractorIds,
      optionIds: question.options.map((option) => option.id),
    })
  }
  return <div className="mode-stack"><div className="session-toolbar"><SessionProgress current={progress.current} total={progress.total} /><StudyOrderControl value={order} onChange={changeOrder} onReshuffle={() => resetSession('random')} /></div><section className="question-card" aria-labelledby="quiz-prompt"><p className="exercise-label">Chọn nghĩa đúng</p><h2 id="quiz-prompt">{record.term}</h2>{record.ipa ? <p className="prompt-support">{record.ipa}</p> : null}<div className="answer-list">{question.options.map((option, index) => <AnswerOption key={option.id} index={index} option={option} answered={answered} isCorrect={option.id === record.id} isSelected={option.id === state.selectedId} onClick={() => answer(option.id)} />)}</div>{answered ? <div className={`feedback ${state.wasCorrect ? 'correct' : 'incorrect'}`} role="status"><strong>{state.wasCorrect ? 'Chính xác!' : 'Chưa đúng.'}</strong>{state.wasCorrect ? null : <span>Đáp án: {record.definition}</span>}</div> : null}</section>{answered ? <Button className="next-button" onClick={() => dispatch({ type: 'next' })}>Tiếp <ArrowRight aria-hidden="true" size={18} /></Button> : null}</div>
}
