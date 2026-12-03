import { Navigate, Route, Routes } from 'react-router'
import { Layout } from '@/components/Layout'
import LoginPage from '@/features/auth/LoginPage'
import JournalPage from '@/features/journal/JournalPage'
import MealFormPage from '@/features/meals/MealFormPage'
import RequireAuth from '@/features/auth/RequireAuth'
import OnboardingPage from '@/features/onboarding/OnboardingPage'
import ProgressPage from '@/features/progress/ProgressPage'
import SettingsPage from '@/features/settings/SettingsPage'
import TodayPage from '@/features/today/TodayPage'
import WeightPage from '@/features/weight/WeightPage'
import WorkoutFormPage from '@/features/workouts/WorkoutFormPage'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route element={<RequireAuth requireProfile={false} />}>
        <Route path="/onboarding" element={<OnboardingPage />} />
      </Route>

      <Route element={<RequireAuth />}>
        <Route element={<Layout />}>
          <Route index element={<TodayPage />} />
          <Route path="journal/:date?" element={<JournalPage />} />
          <Route path="meals/new" element={<MealFormPage />} />
          <Route path="meals/:id" element={<MealFormPage />} />
          <Route path="workouts/new" element={<WorkoutFormPage />} />
          <Route path="workouts/:id" element={<WorkoutFormPage />} />
          <Route path="weight" element={<WeightPage />} />
          <Route path="progress" element={<ProgressPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
