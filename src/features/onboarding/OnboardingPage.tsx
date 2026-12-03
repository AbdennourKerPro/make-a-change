import { useAuth } from '@/features/auth/authContext'

// Placeholder: the real onboarding form is built in phase 4.
export default function OnboardingPage() {
  const { user, signOut } = useAuth()
  return (
    <main>
      <h1>Bienvenue</h1>
      <p>Connecté en tant que {user?.email}. Le formulaire de profil arrive à la prochaine étape.</p>
      <button type="button" onClick={() => signOut()}>
        Se déconnecter
      </button>
    </main>
  )
}
