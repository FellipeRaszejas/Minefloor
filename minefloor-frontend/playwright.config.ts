import { defineConfig, devices } from '@playwright/test';

/** Ponta a ponta. Precisa da API e do front rodando (npm run dev na raiz). */
export default defineConfig({
  testDir: 'e2e',
  use: { baseURL: 'http://localhost:5173' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
});
