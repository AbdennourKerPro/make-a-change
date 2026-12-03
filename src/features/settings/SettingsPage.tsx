import { useAuth } from '@/features/auth/authContext'

// Placeholder: the profile form, favourites and CSV export are added in phases 4, 5 and 9.
export default function SettingsPage() {
  const { signOut } = useAuth()
  return (
    <>
      <h1>Réglages</h1>
      <button type="button" onClick={() => signOut()}>
        Se déconnecter
      </button>
    </>
  )
}
