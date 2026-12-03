import { Navigate } from 'react-router'
import { isProfileComplete, useProfile } from '@/api/profile'
import { ProfileForm } from './ProfileForm'

export default function OnboardingPage() {
  const { data: profile } = useProfile()

  if (!profile) return <p>Chargement…</p>
  // Once saved, the cached profile becomes complete and we leave onboarding.
  if (isProfileComplete(profile)) return <Navigate to="/" replace />

  return (
    <main>
      <h1>Bienvenue sur MaC</h1>
      <p>Quelques informations pour calculer ta cible calorique. Tu pourras tout modifier ensuite.</p>
      <ProfileForm profile={profile} mode="onboarding" />
    </main>
  )
}
