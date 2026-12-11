import { getRetrySessionMetrics } from './retrySession.js'

export function RetrySessionSummary({ state }) {
  const metrics = getRetrySessionMetrics(state)
  return (
    <dl className="session-outcomes" aria-label="Kết quả phiên luyện tập">
      <div><dt>Từ đã ôn</dt><dd>{metrics.total}</dd></div>
      <div><dt>Đúng lần đầu</dt><dd>{metrics.firstAttemptCorrect}</dd></div>
      <div><dt>Sai lần đầu</dt><dd>{metrics.firstAttemptIncorrect}</dd></div>
      <div><dt>Sửa đúng khi ôn lại</dt><dd>{metrics.recovered}</dd></div>
      <div><dt>Còn cần ôn</dt><dd>{metrics.needsReview}</dd></div>
    </dl>
  )
}
