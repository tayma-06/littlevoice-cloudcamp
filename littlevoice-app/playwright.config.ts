import { defineConfig } from '@playwright/test'

// Set E2E_PORT to run several shards side by side, each with its own in-memory server.
const port = process.env.E2E_PORT || '4179'

export default defineConfig({
  testDir: './e2e',
  workers: 1,
  use: { baseURL: 'http://127.0.0.1:' + port, channel: process.env.BROWSER_CHANNEL || 'chrome' },
  webServer: {
    command: 'node server/index.mjs',
    env: { PORT: port, LITTLEVOICE_DB: ':memory:', LITTLEVOICE_MODEL: '', EMBEDDING_PROVIDER: '', LLM_PROVIDER: '', STT_PROVIDER: 'faster-whisper', LITTLEVOICE_ADMIN_CODE: 'browser-test-admin-code' },
    url: 'http://127.0.0.1:' + port,
    reuseExistingServer: false,
  },
})
