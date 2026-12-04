import { Navigate } from 'react-router'
import { isProfileComplete, useProfile } from '@/api/profile'
import { ProfileForm } from './ProfileForm'

export default function OnboardingPage() {
  const { data: profile } = useProfile()

  if (!profile) return <p className="loading">Chargement…</p>
  // Once saved, the cached profile becomes complete and we leave onboarding.
  if (isProfileComplete(profile)) return <Navigate to="/" replace />

  return (
    <main className="onboarding">
      <div className="auth-mark">
        <span className="wordmark">MaC</span>
        <h1>Pose les bases.</h1>
        <p className="lead">Ton profil fixe ta cible calorique. Tout reste modifiable dans les réglages.</p>
      </div>
      <ProfileForm profile={profile} mode="onboarding" />
    </main>
  )
}
