import { Link, useParams } from 'react-router'
import { CatalogError } from '../components/feedback/CatalogError.jsx'
import { CatalogLoading } from '../components/feedback/CatalogLoading.jsx'
import { Breadcrumbs } from '../components/layout/Breadcrumbs.jsx'
import { EmptyState } from '../components/ui/EmptyState.jsx'
import { ProgressBar } from '../components/ui/ProgressBar.jsx'
import { getLevelDefinition } from '../config/catalog.js'
import { useCatalog } from '../data/catalog/useCatalog.js'
import { LevelVocabularyPreview } from '../features/levels/LevelVocabularyPreview.jsx'
import { ResetLevelDialog } from '../features/progress/ResetLevelDialog.jsx'
import { selectProgressForRecords } from '../features/progress/progressSelectors.js'
import { useProgress } from '../features/progress/useProgress.js'
import { StudyModeLinks } from '../features/study/StudyModeLinks.jsx'
import { usePageMeta } from '../hooks/usePageMeta.js'
import { NotFoundPage } from './NotFoundPage.jsx'

export function LevelPage() {
  const { levelId } = useParams()
  const level = getLevelDefinition(levelId)
  const { catalog, status } = useCatalog(levelId)
  const { state } = useProgress()
  usePageMeta(level ? `Từ vựng ${level.label}` : 'Không tìm thấy')
  if (!level) return <NotFoundPage />
  if (status === 'idle' || status === 'loading') return <CatalogLoading />
  if (status === 'error') return <CatalogError />
  const records = catalog?.indexes.byLevel.get(level.id) ?? []
  if (!records.length) return <EmptyState titleAs="h1" title={`${level.label} · Chưa có dữ liệu`} description="Tệp CSV cho cấp độ này chưa được thêm. Hãy chọn một cấp độ đang khả dụng." action={<Link className="ui-button ui-button--secondary" to="/levels">Xem các cấp độ</Link>} />
  const progress = selectProgressForRecords(records, state)
  return (
    <div className="page-stack topic-page">
      <Breadcrumbs items={[{ label: 'Cấp độ', to: '/levels' }, { label: level.label }]} />
      <header className="topic-header">
        <div><p className="eyebrow">CEFR {level.label} · {records.length} từ</p><h1 tabIndex="-1">Từ vựng {level.label}</h1><p>{level.description}</p></div>
        <div className="topic-progress"><ProgressBar label="Đã học" max={progress.total} value={progress.learned} valueText={`${progress.learned}/${progress.total} · ${progress.percentage}%`} /><div className="status-counts"><span>{progress.review} cần ôn</span><span>{progress.notStudied} chưa học</span></div></div>
      </header>
      <section className="topic-modes" aria-labelledby="choose-mode"><div className="section-heading section-heading--editorial"><h2 id="choose-mode">Chọn cách học</h2><p>Bắt đầu ngay với toàn bộ từ trong cấp độ.</p></div><StudyModeLinks levelId={level.id} />{progress.review ? <Link className="inline-link" to={`/levels/${level.id}/review`}>Ôn {progress.review} từ cần xem lại</Link> : null}</section>
      <LevelVocabularyPreview records={records.slice(0, 8)} total={records.length} />
      <div className="secondary-actions"><ResetLevelDialog ids={records.map((record) => record.id)} levelId={level.id} levelName={`cấp độ ${level.label}`} /></div>
    </div>
  )
}
