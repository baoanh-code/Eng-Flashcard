import { Link } from 'react-router'
import { useCatalog } from '../../data/catalog/useCatalog.js'
import { selectProgressForRecords } from '../progress/progressSelectors.js'
import { useProgress } from '../progress/useProgress.js'

export function LevelCard({ index, level }) {
  const { catalog, status } = useCatalog(level.id)
  const { state } = useProgress()
  const records = catalog?.indexes.byLevel.get(level.id) ?? []
  const progress = selectProgressForRecords(records, state)
  const available = status === 'ready' || status === 'partial'
  const loading = status === 'idle' || status === 'loading'

  return (
    <article className={`topic-card level-card ${available ? '' : 'is-unavailable'}`}>
      {available ? (
        <Link className="topic-card__main" to={`/levels/${level.id}`}>
          <span className="topic-card__number">{String(index + 1).padStart(2, '0')}</span>
          <span className="topic-card__label">CEFR LEVEL</span>
          <h2>{level.label}</h2>
          <span className="topic-card__count">{records.length} từ · {progress.percentage}% đã học</span>
          <span className="topic-card__arrow" aria-hidden="true">→</span>
        </Link>
      ) : (
        <div className="topic-card__main" aria-disabled="true">
          <span className="topic-card__number">{String(index + 1).padStart(2, '0')}</span>
          <span className="topic-card__label">CEFR LEVEL</span>
          <h2>{level.label}</h2>
          <span className="topic-card__count">{loading ? 'Đang kiểm tra…' : 'Chưa có dữ liệu'}</span>
          <span className="topic-card__arrow" aria-hidden="true">—</span>
        </div>
      )}
    </article>
  )
}
