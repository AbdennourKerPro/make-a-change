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

  if (loading) return <p className="loading">Chargement…</p>
  if (!user) return <Navigate to="/login" replace />

  if (profile.isPending) return <p className="loading">Chargement…</p>
  if (profile.isError) {
    return (
      <main className="auth" role="alert">
        <div className="stack">
          <h1>Profil indisponible</h1>
          <p className="lead">La base de données se réveille peut-être. Réessaie dans quelques secondes.</p>
          <p className="error">Détail : {profile.error.message}</p>
        </div>
        <button type="button" className="btn-primary btn-block" onClick={() => profile.refetch()}>
          Réessayer
        </button>
      </main>
    )
  }

  if (requireProfile && !isProfileComplete(profile.data)) {
    return <Navigate to="/onboarding" replace />
  }
  return <Outlet />
}
