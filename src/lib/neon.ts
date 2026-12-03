import { createClient } from '@neon/neon-js'
import { BetterAuthReactAdapter } from '@neon/neon-js/auth/react/adapters'
import type { Database } from '@/types/database'

const authUrl = import.meta.env.VITE_NEON_AUTH_URL
const dataApiUrl = import.meta.env.VITE_NEON_DATA_API_URL

if (!authUrl || !dataApiUrl) {
  throw new Error(
    'Missing VITE_NEON_AUTH_URL or VITE_NEON_DATA_API_URL. Copy .env.example to .env and fill both values (see docs/SETUP.md §C).',
  )
}

export const neon = createClient<Database>({
  auth: { url: authUrl, adapter: BetterAuthReactAdapter() },
  dataApi: { url: dataApiUrl },
})
