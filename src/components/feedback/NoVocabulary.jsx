import { BookOpen } from 'lucide-react'
import { Link } from 'react-router'
import { EmptyState } from '../ui/EmptyState.jsx'

export function NoVocabulary({ title = 'Chưa có từ vựng' }) {
  return <EmptyState titleAs="h1" icon={BookOpen} title={title} description="Cấp độ này chưa có dữ liệu hợp lệ. Bạn có thể chọn cấp độ khác." action={<Link className="ui-button ui-button--primary" to="/levels">Xem cấp độ</Link>} />
}
