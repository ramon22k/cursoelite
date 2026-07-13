import { test, expect } from '@playwright/test'
import { createTestUser, deleteTestUser } from './fixtures'

test.describe('login', () => {
  const email = `vendedor.${Date.now()}@teste.com`
  const password = 'SenhaForte123!'
  let userId: string

  test.beforeAll(async () => {
    const user = await createTestUser({
      email,
      password,
      nome: 'Vendedor Teste',
      role: 'vendedor',
    })
    userId = user.id
  })

  test.afterAll(async () => {
    await deleteTestUser(userId)
  })

  test('login com credenciais válidas redireciona para o dashboard', async ({ page }) => {
    await page.goto('/login')
    await page.getByLabel('Email').fill(email)
    await page.getByLabel('Senha').fill(password)
    await page.getByRole('button', { name: 'Entrar' }).click()
    await expect(page).toHaveURL('/dashboard')
    await expect(page.getByText('Vendedor Teste')).toBeVisible()
  })

  test('login com senha incorreta mostra erro genérico', async ({ page }) => {
    await page.goto('/login')
    await page.getByLabel('Email').fill(email)
    await page.getByLabel('Senha').fill('senhaerrada')
    await page.getByRole('button', { name: 'Entrar' }).click()
    await expect(page.locator('form').getByRole('alert')).toHaveText('Email ou senha incorretos.')
    await expect(page).toHaveURL('/login')
  })
})

test.describe('conta desativada', () => {
  const email = `desativado.${Date.now()}@teste.com`
  const password = 'SenhaForte123!'
  let userId: string

  test.beforeAll(async () => {
    const user = await createTestUser({
      email,
      password,
      nome: 'Vendedor Desativado',
      role: 'vendedor',
      ativo: false,
    })
    userId = user.id
  })

  test.afterAll(async () => {
    await deleteTestUser(userId)
  })

  test('bloqueia login mesmo com senha correta', async ({ page }) => {
    await page.goto('/login')
    await page.getByLabel('Email').fill(email)
    await page.getByLabel('Senha').fill(password)
    await page.getByRole('button', { name: 'Entrar' }).click()
    await expect(page.locator('form').getByRole('alert')).toHaveText(
      'Conta desativada. Fale com o administrador.'
    )
  })
})
