import { LevelList } from '../features/levels/LevelList.jsx'
import { usePageMeta } from '../hooks/usePageMeta.js'

export function LevelsPage() {
  usePageMeta('Cấp độ từ vựng')
  return (
    <div className="page-stack topics-page">
      <header className="page-heading topics-heading">
        <div>
          <p className="eyebrow">CEFR · A1 ĐẾN B2</p>
          <h1 tabIndex="-1">Chọn cấp độ phù hợp với bạn.</h1>
          <p>Mỗi cấp độ sử dụng một tệp CSV độc lập. Bạn có thể bắt đầu ngay với dữ liệu đang có.</p>
        </div>
      </header>
      <LevelList />
    </div>
  )
}
