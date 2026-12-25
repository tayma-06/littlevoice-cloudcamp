import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  workers: 1,
  use: { baseURL: 'http://127.0.0.1:4179', channel: process.env.BROWSER_CHANNEL || 'chrome' },
  webServer: {
    command: 'node server/index.mjs',
    env: {
      PORT: '4179',
      LITTLEVOICE_DB: ':memory:',
      LITTLEVOICE_MODEL: '',
      LLM_PROVIDER: 'none',
      GEMINI_API_KEY: '',
      XAI_API_KEY: '',
      STT_PROVIDER: 'none',
      TTS_PROVIDER: 'browser',
      EMBEDDING_PROVIDER: '',
      LITTLEVOICE_NO_PAID_APIS: '1',
    },
    url: 'http://127.0.0.1:4179',
    reuseExistingServer: false,
  },
})
