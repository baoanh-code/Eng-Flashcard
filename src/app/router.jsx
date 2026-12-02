import { Navigate, Route, Routes, useParams } from 'react-router'
import { AppShell } from '../components/layout/AppShell.jsx'
import { HomePage } from '../pages/HomePage.jsx'
import { LevelPage } from '../pages/LevelPage.jsx'
import { LevelsPage } from '../pages/LevelsPage.jsx'
import { NotFoundPage } from '../pages/NotFoundPage.jsx'
import { ProgressPage } from '../pages/ProgressPage.jsx'
import { ReviewPage } from '../pages/ReviewPage.jsx'
import { StudyPage } from '../pages/StudyPage.jsx'
import { VocabularyPage } from '../pages/VocabularyPage.jsx'

function LegacyTopicRedirect({ study = false }) {
  const { levelId, mode } = useParams()
  const targetLevel = levelId === 'general' ? 'a1' : levelId
  return <Navigate replace to={study ? `/levels/${targetLevel}/study/${mode}` : `/levels/${targetLevel}`} />
}

export function AppRouter() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<HomePage />} />
        <Route path="levels" element={<LevelsPage />} />
        <Route path="levels/:levelId" element={<LevelPage />} />
        <Route path="levels/:levelId/study/:mode" element={<StudyPage />} />
        <Route path="levels/:levelId/review" element={<ReviewPage />} />
        <Route path="levels/:levelId/progress" element={<ProgressPage />} />
        <Route path="levels/:levelId/topics" element={<LegacyTopicRedirect />} />
        <Route path="levels/:levelId/topics/:topicId" element={<LegacyTopicRedirect />} />
        <Route path="levels/:levelId/topics/:topicId/study/:mode" element={<LegacyTopicRedirect study />} />
        <Route path="vocabulary" element={<VocabularyPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
