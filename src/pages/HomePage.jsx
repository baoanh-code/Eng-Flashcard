import { ArrowDown, ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { CatalogError } from '../components/feedback/CatalogError.jsx'
import { CatalogLoading } from '../components/feedback/CatalogLoading.jsx'
import { useCatalog } from '../data/catalog/useCatalog.js'
import { LevelList } from '../features/levels/LevelList.jsx'
import { selectContinueTarget, selectProgressForRecords } from '../features/progress/progressSelectors.js'
import { useProgress } from '../features/progress/useProgress.js'
import { StudyModeLinks } from '../features/study/StudyModeLinks.jsx'
import { usePageMeta } from '../hooks/usePageMeta.js'

export function HomePage() {
  usePageMeta('Học và ôn từ vựng tiếng Anh theo cấp độ')
  const { catalog, status } = useCatalog('a1')
  const { state } = useProgress()
  const { catalog: continueCatalog } = useCatalog(state.lastSession?.levelId ?? 'a1')
  if (status === 'idle' || status === 'loading') return <CatalogLoading />
  if (status === 'error' || !catalog) return <CatalogError />
  const records = catalog.indexes.byLevel.get('a1') ?? []
  const progress = selectProgressForRecords(records, state)
  const continueTarget = continueCatalog ? selectContinueTarget(state, continueCatalog) : null
  const primaryTarget = continueTarget ? `/levels/${continueTarget.levelId}/study/${continueTarget.mode}` : '/levels/a1'
  return (
    <div className="home-page">
      <section className="home-hero"><div className="home-intro"><p className="eyebrow">ENGLISH VOCABULARY · CEFR A1–B2</p><h1 tabIndex="-1">Từ vựng thực tế<br />cho mỗi ngày.</h1><p>Học và ôn từ vựng tiếng Anh theo cấp độ, kèm phiên âm, cách dùng và ví dụ rõ ràng.</p><Link className="ui-button ui-button--primary ui-button--large" to={primaryTarget}>{continueTarget ? 'Học tiếp' : 'Bắt đầu với A1'} {continueTarget ? <ArrowRight aria-hidden="true" size={18} /> : <ArrowDown aria-hidden="true" size={18} />}</Link></div></section>
      <dl className="home-facts" aria-label="Thông tin thư viện"><div><dt>Cấp độ</dt><dd>4</dd></div><div><dt>Từ A1</dt><dd>{records.length}</dd></div><div><dt>Mặc định</dt><dd>A1</dd></div><div><dt>Đã học</dt><dd>{progress.learned}/{progress.total}</dd></div></dl>
      <section className="home-library" id="level-library" aria-labelledby="levels-title"><div className="library-heading"><div><p className="section-index" aria-hidden="true">04</p><p className="eyebrow">CẤP ĐỘ CEFR</p><h2 id="levels-title">Chọn cấp độ từ vựng</h2></div><p>Cấp độ có tệp CSV sẽ sẵn sàng để học ngay.</p></div><LevelList /></section>
      <section className="home-study-entry" aria-labelledby="quick-title"><div className="section-heading section-heading--editorial"><p className="eyebrow">BỐN CHẾ ĐỘ HỌC</p><h2 id="quick-title">Chọn cách bạn muốn luyện.</h2><p>Bắt đầu với A1 và đổi chế độ bất cứ lúc nào trong phiên học.</p></div><StudyModeLinks levelId="a1" /></section>
    </div>
  )
}
