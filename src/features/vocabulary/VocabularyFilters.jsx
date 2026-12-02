import { CEFR_LEVELS } from '../../config/catalog.js'

export function VocabularyFilters({ filters, onChange }) {
  return <div className="filter-bar"><label><span>Tìm từ, nghĩa hoặc cách dùng</span><input type="search" value={filters.query} onChange={(event) => onChange('query', event.target.value)} /></label><label><span>Cấp độ</span><select value={filters.level} onChange={(event) => onChange('level', event.target.value)}>{CEFR_LEVELS.map((level) => <option key={level.id} value={level.id}>{level.label}</option>)}</select></label><label><span>Trạng thái</span><select value={filters.status} onChange={(event) => onChange('status', event.target.value)}><option value="all">Tất cả</option><option value="learned">Đã học</option><option value="review">Cần ôn</option><option value="not-studied">Chưa học</option></select></label></div>
}
