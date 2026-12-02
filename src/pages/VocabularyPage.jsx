import { SearchX } from 'lucide-react'
import { useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { CatalogError } from '../components/feedback/CatalogError.jsx'
import { CatalogLoading } from '../components/feedback/CatalogLoading.jsx'
import { EmptyState } from '../components/ui/EmptyState.jsx'
import { CEFR_LEVEL_IDS } from '../config/catalog.js'
import { useCatalog } from '../data/catalog/useCatalog.js'
import { useProgress } from '../features/progress/useProgress.js'
import { ExportMenu } from '../features/vocabulary/ExportMenu.jsx'
import { filterVocabulary } from '../features/vocabulary/filterVocabulary.js'
import { VocabularyFilters } from '../features/vocabulary/VocabularyFilters.jsx'
import { VocabularyList } from '../features/vocabulary/VocabularyList.jsx'
import { usePageMeta } from '../hooks/usePageMeta.js'

const validStatuses = new Set(['all', 'learned', 'review', 'not-studied'])
const emptySearchIndex = new Map()

export function VocabularyPage() {
  usePageMeta('Từ vựng')
  const [params, setParams] = useSearchParams()
  const requestedLevel = params.get('level')?.toLowerCase()
  const level = CEFR_LEVEL_IDS.includes(requestedLevel) ? requestedLevel : 'a1'
  const { catalog, status } = useCatalog(level)
  const { state } = useProgress()
  const statusParam = params.get('status') ?? 'all'
  const filterStatus = validStatuses.has(statusParam) ? statusParam : 'all'
  const query = params.get('q') ?? ''
  const records = useMemo(() => filterVocabulary(catalog?.records ?? [], { level, status: filterStatus, query }, state, catalog?.indexes.searchIndex ?? emptySearchIndex), [catalog, filterStatus, level, query, state])
  if (status === 'idle' || status === 'loading') return <CatalogLoading />
  if (status === 'error') return <CatalogError />
  function change(key, value) { const next = new URLSearchParams(params); const name = key === 'query' ? 'q' : key; if (!value || value === 'all') next.delete(name); else next.set(name, value); if (key === 'level') { next.set('level', value); next.delete('q'); next.delete('status') } else next.set('level', level); setParams(next) }
  return <div className="page-stack vocabulary-page"><header className="page-heading"><div><h1 tabIndex="-1">Thư viện từ vựng</h1><p>Tìm theo từ, nghĩa, cách dùng hoặc trạng thái học trong cấp độ đã chọn.</p></div>{records.length ? <ExportMenu levelId={level} records={records} /> : null}</header><VocabularyFilters filters={{ level, status: filterStatus, query }} onChange={change} /><p className="result-count" aria-live="polite">{records.length} kết quả</p>{records.length ? <VocabularyList records={records} progress={state} /> : <EmptyState icon={SearchX} title={catalog?.records.length ? 'Không tìm thấy từ' : `${level.toUpperCase()} · Chưa có dữ liệu`} description={catalog?.records.length ? 'Hãy thử thay đổi từ khóa hoặc bộ lọc.' : 'Chọn một cấp độ khác hoặc thêm tệp CSV tương ứng.'} />}</div>
}
