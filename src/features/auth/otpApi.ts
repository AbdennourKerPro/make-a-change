import { neon } from '@/lib/neon'

/**
 * The Email OTP plugin is loaded at runtime by @neon/neon-js but missing from its published
 * types, so we describe the two calls we use by hand. Calls return `{ data, error }`
 * (the client is configured with `throw: false`), but we also guard against thrown errors.
 */
type OtpError = { message?: string; code?: string; status?: number } | null
type OtpResult = { data: unknown; error: OtpError }

interface OtpClient {
  emailOtp: {
    sendVerificationOtp(args: { email: string; type: 'sign-in' }): Promise<OtpResult>
  }
  signIn: {
    emailOtp(args: { email: string; otp: string }): Promise<OtpResult>
  }
}

const otp = neon.auth as unknown as OtpClient

export class AuthFlowError extends Error {}

function toFlowError(source: unknown): AuthFlowError {
  const e = (source ?? {}) as { code?: string; status?: number; message?: string }
  const code = (e.code ?? '').toUpperCase()
  if (code.includes('TOO_MANY') || e.status === 429) {
    return new AuthFlowError('Trop de tentatives. Patiente quelques minutes avant de réessayer.')
  }
  if (code.includes('EXPIRED')) {
    return new AuthFlowError('Ce code a expiré. Demande un nouveau code.')
  }
  if (code.includes('INVALID')) {
    return new AuthFlowError('Code invalide. Vérifie les 6 chiffres.')
  }
  return new AuthFlowError('Une erreur est survenue. Réessaie dans un instant.')
}

async function call(fn: () => Promise<OtpResult>): Promise<void> {
  let res: OtpResult
  try {
    res = await fn()
  } catch (err) {
    throw toFlowError(err)
  }
  if (res.error) throw toFlowError(res.error)
}

export function sendLoginCode(email: string): Promise<void> {
  return call(() => otp.emailOtp.sendVerificationOtp({ email, type: 'sign-in' }))
}

export function verifyLoginCode(email: string, code: string): Promise<void> {
  return call(() => otp.signIn.emailOtp({ email, otp: code }))
}
