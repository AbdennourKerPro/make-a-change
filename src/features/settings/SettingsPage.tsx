import { LogOut } from 'lucide-react'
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
      <section className="stack" aria-labelledby="profile-title">
        <h2 id="profile-title" className="section-title">
          Profil et cible
        </h2>
        {profile && latest.isSuccess ? (
          <ProfileForm profile={profile} mode="settings" referenceWeightKg={latest.data?.weight_kg} />
        ) : (
          <p className="loading">Chargement…</p>
        )}
      </section>
      <FavoritesSection />
      <ExportSection />
      <section className="stack" aria-labelledby="account-title">
        <h2 id="account-title" className="section-title">
          Compte
        </h2>
        <button type="button" className="btn-block" onClick={() => signOut()}>
          <LogOut size={18} aria-hidden />
          Se déconnecter
        </button>
      </section>
    </>
  )
}
