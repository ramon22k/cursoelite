import { test, expect } from '@playwright/test'

test('acessar /dashboard sem sessão redireciona para /login', async ({ page }) => {
  await page.goto('/dashboard')
  await expect(page).toHaveURL(/\/login\?redirect=%2Fdashboard/)
})

test('acessar /admin/usuarios sem sessão redireciona para /login', async ({ page }) => {
  await page.goto('/admin/usuarios')
  await expect(page).toHaveURL(/\/login\?redirect=%2Fadmin%2Fusuarios/)
})
