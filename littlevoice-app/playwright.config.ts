import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  workers: 1,
  use: { baseURL: 'http://127.0.0.1:4179', channel: process.env.BROWSER_CHANNEL || 'chrome' },
  webServer: {
    command: 'node server/index.mjs',
    env: { PORT: '4179', LITTLEVOICE_DB: ':memory:', LITTLEVOICE_MODEL: '' },
    url: 'http://127.0.0.1:4179',
    reuseExistingServer: false,
  },
})
