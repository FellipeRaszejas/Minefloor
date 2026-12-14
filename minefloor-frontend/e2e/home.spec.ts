import { expect, test } from '@playwright/test';

test('mostra o Desafio Diário vindo da API Java', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId('api-status')).toHaveAttribute('data-status', 'online');
  await expect(page.getByTestId('daily-source')).toHaveAttribute('data-source', 'server');
  await expect(page.getByTestId('daily-code')).toHaveText(/^S16x16-D2-CL-d\d{8}$/);
});

test('troca de idioma', async ({ page }) => {
  await page.goto('/');
  await page.locator('#lang').selectOption('en');
  await expect(page.getByText('Daily Challenge')).toBeVisible();
  await page.locator('#lang').selectOption('es');
  await expect(page.getByText('Desafío Diario')).toBeVisible();
});
