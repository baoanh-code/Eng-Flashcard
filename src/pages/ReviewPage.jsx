import { useParams } from 'react-router'
import { CatalogError } from '../components/feedback/CatalogError.jsx'
import { CatalogLoading } from '../components/feedback/CatalogLoading.jsx'
import { NoVocabulary } from '../components/feedback/NoVocabulary.jsx'
import { Breadcrumbs } from '../components/layout/Breadcrumbs.jsx'
import { getLevelDefinition } from '../config/catalog.js'
import { useCatalog } from '../data/catalog/useCatalog.js'
import { selectReviewRecords } from '../features/progress/progressSelectors.js'
import { useProgress } from '../features/progress/useProgress.js'
import { ReviewEmptyState } from '../features/review/ReviewEmptyState.jsx'
import { ReviewFlashcards } from '../features/review/ReviewFlashcards.jsx'
import { usePageMeta } from '../hooks/usePageMeta.js'
import { NotFoundPage } from './NotFoundPage.jsx'

export function ReviewPage() {
  const { levelId } = useParams()
  const level = getLevelDefinition(levelId)
  const { catalog, status } = useCatalog(levelId)
  const { dispatch, state } = useProgress()
  usePageMeta(level ? `Ôn tập ${level.label}` : 'Ôn tập')
  if (!level) return <NotFoundPage />
  if (status === 'idle' || status === 'loading') return <CatalogLoading />
  if (status === 'error') return <CatalogError />
  const base = catalog?.indexes.byLevel.get(levelId) ?? []
  if (!base.length) return <NoVocabulary title={`${level.label} · Chưa có dữ liệu`} />
  const records = selectReviewRecords(base, state)
  if (!records.length) return <ReviewEmptyState levelId={levelId} />
  return <div className="study-page review-page"><Breadcrumbs items={[{ label: 'Cấp độ', to: '/levels' }, { label: level.label, to: `/levels/${levelId}` }, { label: 'Ôn tập' }]} /><header className="study-heading"><div><p className="study-context">{records.length} từ trong hàng đợi</p><h1 tabIndex="-1">Ôn tập {level.label}</h1></div></header><div className="study-workspace"><ReviewFlashcards records={records} order={state.settings.studyOrderByMode.flashcards} levelId={levelId} onOrderChange={(studyOrder) => dispatch({ type: 'setStudyOrder', mode: 'flashcards', studyOrder })} onClassify={(id, classification) => dispatch({ type: classification === 'learned' ? 'markLearned' : 'markReview', id })} /></div></div>
}
