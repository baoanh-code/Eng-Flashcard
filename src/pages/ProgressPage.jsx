import { useParams } from 'react-router'
import { CatalogError } from '../components/feedback/CatalogError.jsx'
import { CatalogLoading } from '../components/feedback/CatalogLoading.jsx'
import { NoVocabulary } from '../components/feedback/NoVocabulary.jsx'
import { getLevelDefinition } from '../config/catalog.js'
import { useCatalog } from '../data/catalog/useCatalog.js'
import { ProgressSummary } from '../features/progress/ProgressSummary.jsx'
import { ResetAllDialog } from '../features/progress/ResetAllDialog.jsx'
import { selectProgressForRecords } from '../features/progress/progressSelectors.js'
import { useProgress } from '../features/progress/useProgress.js'
import { usePageMeta } from '../hooks/usePageMeta.js'
import { NotFoundPage } from './NotFoundPage.jsx'

export function ProgressPage() {
  const { levelId } = useParams()
  const level = getLevelDefinition(levelId)
  const { catalog, status } = useCatalog(levelId)
  const { state } = useProgress()
  usePageMeta(level ? `Tiến độ ${level.label}` : 'Tiến độ')
  if (!level) return <NotFoundPage />
  if (status === 'idle' || status === 'loading') return <CatalogLoading />
  if (status === 'error') return <CatalogError />
  const records = catalog?.indexes.byLevel.get(levelId) ?? []
  if (!records.length) return <NoVocabulary title={`${level.label} · Chưa có dữ liệu`} />
  const overall = selectProgressForRecords(records, state)
  return <div className="page-stack progress-page"><header className="page-heading"><div><p className="eyebrow">TIẾN ĐỘ {level.label} TRÊN THIẾT BỊ NÀY</p><h1 tabIndex="-1">Tiến độ từ vựng</h1><p>Một cái nhìn ngắn gọn về những từ bạn đã nhớ trong cấp độ {level.label}.</p></div></header><ProgressSummary progress={overall} /><div className="danger-zone"><h2>Bắt đầu lại</h2><p>Xóa toàn bộ trạng thái đã học và cần ôn trên thiết bị này. Tùy chọn thứ tự học cũng sẽ trở về mặc định.</p><ResetAllDialog /></div></div>
}
