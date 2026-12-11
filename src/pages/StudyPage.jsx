import { useEffect } from 'react'
import { useParams } from 'react-router'
import { CatalogError } from '../components/feedback/CatalogError.jsx'
import { CatalogLoading } from '../components/feedback/CatalogLoading.jsx'
import { NoVocabulary } from '../components/feedback/NoVocabulary.jsx'
import { getLevelDefinition } from '../config/catalog.js'
import { useCatalog } from '../data/catalog/useCatalog.js'
import { FlashcardMode } from '../features/flashcards/FlashcardMode.jsx'
import { MatchingMode } from '../features/matching/MatchingMode.jsx'
import { useProgress } from '../features/progress/useProgress.js'
import { MultipleChoiceMode } from '../features/quiz/MultipleChoiceMode.jsx'
import { StudyLayout } from '../features/study/StudyLayout.jsx'
import { studyModes } from '../features/study/studyModes.js'
import { WritingMode } from '../features/writing/WritingMode.jsx'
import { usePageMeta } from '../hooks/usePageMeta.js'
import { NotFoundPage } from './NotFoundPage.jsx'

export function StudyPage() {
  const { levelId, mode } = useParams()
  const level = getLevelDefinition(levelId)
  const { catalog, status } = useCatalog(levelId)
  const { dispatch, state } = useProgress()
  const modeDefinition = studyModes.find((item) => item.id === mode)
  const records = catalog?.indexes.byLevel.get(levelId) ?? []
  usePageMeta(level && modeDefinition ? `${modeDefinition.label} · ${level.label}` : 'Học')
  useEffect(() => {
    if (level && modeDefinition && records.length) dispatch({ type: 'updateLastSession', levelId, mode })
  }, [dispatch, level, levelId, mode, modeDefinition, records.length])
  if (!level || !modeDefinition) return <NotFoundPage />
  if (status === 'idle' || status === 'loading') return <CatalogLoading />
  if (status === 'error') return <CatalogError />
  if (!records.length) return <NoVocabulary title={`${level.label} · Chưa có dữ liệu`} />
  const order = state.settings.studyOrderByMode[mode]
  const modeProps = { levelId, records, levelRecords: records, order, onOrderChange: (studyOrder) => dispatch({ type: 'setStudyOrder', mode, studyOrder }) }
  const markNeedsReview = (id) => dispatch({ type: 'markReview', id })
  return <StudyLayout levelId={levelId} records={records}>{mode === 'flashcards' ? <FlashcardMode key={`${levelId}:${mode}`} {...modeProps} onClassify={(id, classification) => dispatch({ type: classification === 'learned' ? 'markLearned' : 'markReview', id })} /> : mode === 'multiple-choice' ? <MultipleChoiceMode key={`${levelId}:${mode}`} {...modeProps} onNeedsReview={markNeedsReview} /> : mode === 'writing' ? <WritingMode key={`${levelId}:${mode}`} {...modeProps} onNeedsReview={markNeedsReview} /> : <MatchingMode key={`${levelId}:${mode}`} {...modeProps} />}</StudyLayout>
}
