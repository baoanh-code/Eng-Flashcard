import { Breadcrumbs } from '../../components/layout/Breadcrumbs.jsx'
import { selectProgressForRecords } from '../progress/progressSelectors.js'
import { useProgress } from '../progress/useProgress.js'
import { ModeSwitcher } from './ModeSwitcher.jsx'

export function StudyLayout({ children, levelId, records }) {
  const { state } = useProgress()
  const progress = selectProgressForRecords(records, state)
  const label = levelId.toUpperCase()
  return <div className="study-page"><Breadcrumbs items={[{ label: 'Cấp độ', to: '/levels' }, { label, to: `/levels/${levelId}` }, { label: 'Học' }]} /><div className="study-session-summary" aria-label="Tiến độ cấp độ"><span><strong>{progress.learned}</strong> đã học</span><span><strong>{progress.review}</strong> cần ôn lại</span></div><header className="study-heading"><div className="study-heading__copy"><p className="study-context">CEFR {label} · {records.length} TỪ</p><h1 tabIndex="-1">Từ vựng {label}</h1><p>Luyện tập toàn bộ từ vựng của cấp độ này.</p></div><ModeSwitcher levelId={levelId} /></header><div className="study-workspace">{children}</div></div>
}
