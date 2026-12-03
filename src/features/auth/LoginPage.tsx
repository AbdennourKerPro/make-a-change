import { useEffect, useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { Field } from '@/components/Field'
import { AuthFlowError, sendLoginCode, verifyLoginCode } from './otpApi'
import { useAuth } from './authContext'

const RESEND_DELAY_S = 30

export default function LoginPage() {
  const { user, loading, refresh } = useAuth()
  const navigate = useNavigate()
  const [step, setStep] = useState<'email' | 'code'>('email')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [cooldown, setCooldown] = useState(0)

  useEffect(() => {
    if (cooldown <= 0) return
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000)
    return () => clearTimeout(t)
  }, [cooldown])

  if (!loading && user) return <Navigate to="/" replace />

  function messageOf(err: unknown): string {
    return err instanceof AuthFlowError ? err.message : 'Une erreur est survenue. Réessaie dans un instant.'
  }

  async function send(e?: FormEvent) {
    e?.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await sendLoginCode(email.trim())
      setStep('code')
      setCode('')
      setCooldown(RESEND_DELAY_S)
    } catch (err) {
      setError(messageOf(err))
    } finally {
      setBusy(false)
    }
  }

  async function verify(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await verifyLoginCode(email.trim(), code.trim())
      await refresh()
      navigate('/', { replace: true })
    } catch (err) {
      setError(messageOf(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <main>
      <h1>Make a Change</h1>
      {step === 'email' ? (
        <form onSubmit={send}>
          <p>Connecte-toi avec ton adresse e-mail : tu recevras un code à 6 chiffres.</p>
          <Field label="Adresse e-mail">
            <input
              type="email"
              required
              autoComplete="email"
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </Field>
          {error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}
          <button type="submit" disabled={busy || !email}>
            {busy ? 'Envoi…' : 'Recevoir le code'}
          </button>
        </form>
      ) : (
        <form onSubmit={verify}>
          <p>
            Code envoyé à <strong>{email}</strong>. Pense à vérifier tes spams.
          </p>
          <Field label="Code à 6 chiffres">
            <input
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              maxLength={6}
              required
              autoFocus
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
            />
          </Field>
          {error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}
          <button type="submit" disabled={busy || code.length !== 6}>
            {busy ? 'Vérification…' : 'Se connecter'}
          </button>
          <p className="row">
            <button type="button" onClick={() => send()} disabled={busy || cooldown > 0}>
              {cooldown > 0 ? `Renvoyer le code (${cooldown} s)` : 'Renvoyer le code'}
            </button>
            <button
              type="button"
              onClick={() => {
                setStep('email')
                setError(null)
              }}
              disabled={busy}
            >
              Changer d'e-mail
            </button>
          </p>
        </form>
      )}
    </main>
  )
}
