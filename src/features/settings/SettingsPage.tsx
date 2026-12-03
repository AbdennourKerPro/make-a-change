import { useProfile } from '@/api/profile'
import { useLatestWeighIn } from '@/api/weighIns'
import { useAuth } from '@/features/auth/authContext'
import { ProfileForm } from '@/features/onboarding/ProfileForm'
import { ExportSection } from './ExportSection'
import { FavoritesSection } from './FavoritesSection'

export default function SettingsPage() {
  const { signOut } = useAuth()
  const { data: profile } = useProfile()
  const latest = useLatestWeighIn()

  return (
    <>
      <h1>Réglages</h1>
      <h2>Profil</h2>
      {profile && latest.isSuccess ? (
        <ProfileForm profile={profile} mode="settings" referenceWeightKg={latest.data?.weight_kg} />
      ) : (
        <p>Chargement…</p>
      )}
      <FavoritesSection />
      <ExportSection />
      <h2>Compte</h2>
      <button type="button" onClick={() => signOut()}>
        Se déconnecter
      </button>
    </>
  )
}
