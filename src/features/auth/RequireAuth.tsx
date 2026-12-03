import { Navigate, Outlet } from 'react-router'
import { isProfileComplete, useProfile } from '@/api/profile'
import { useAuth } from './authContext'

/**
 * Route guard. No session -> /login. With `requireProfile` (default), an incomplete profile
 * -> /onboarding. The onboarding route itself uses `requireProfile={false}`.
 */
export default function RequireAuth({ requireProfile = true }: { requireProfile?: boolean }) {
  const { user, loading } = useAuth()
  const profile = useProfile()

  if (loading) return <p>Chargement…</p>
  if (!user) return <Navigate to="/login" replace />

  if (profile.isPending) return <p>Chargement…</p>
  if (profile.isError) {
    return (
      <div role="alert">
        <p>Impossible de charger ton profil. La base de données se réveille peut-être, réessaie.</p>
        <p className="error">Détail : {profile.error.message}</p>
        <button type="button" onClick={() => profile.refetch()}>
          Réessayer
        </button>
      </div>
    )
  }

  if (requireProfile && !isProfileComplete(profile.data)) {
    return <Navigate to="/onboarding" replace />
  }
  return <Outlet />
}
