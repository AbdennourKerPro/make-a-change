// DEV ONLY: serves the app on synthetic in-memory data for design review.
// `npx vite --config vite.demo.config.ts` — never used by `npm run build`.
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: [
      { find: /^@\/lib\/neon$/, replacement: fileURLToPath(new URL('./src/dev/fakeNeon.ts', import.meta.url)) },
      { find: '@', replacement: fileURLToPath(new URL('./src', import.meta.url)) },
    ],
  },
  server: { port: 5180, strictPort: true },
})
