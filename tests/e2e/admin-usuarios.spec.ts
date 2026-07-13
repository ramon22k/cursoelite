import { test, expect } from '@playwright/test'
import { createTestUser, deleteTestUser, adminClient } from './fixtures'

test.describe('gerenciamento de usuários', () => {
  const adminEmail = `admin.${Date.now()}@teste.com`
  const vendedorEmail = `vendedor2.${Date.now()}@teste.com`
  const password = 'SenhaForte123!'
  let adminId: string
  let vendedorId: string
  let novoVendedorId: string | undefined

  test.beforeAll(async () => {
    const admin = await createTestUser({
      email: adminEmail,
      password,
      nome: 'Admin Teste',
      role: 'admin',
    })
    adminId = admin.id

    const vendedor = await createTestUser({
      email: vendedorEmail,
      password,
      nome: 'Vendedor Sem Acesso',
      role: 'vendedor',
    })
    vendedorId = vendedor.id
  })

  test.afterAll(async () => {
    await deleteTestUser(adminId)
    await deleteTestUser(vendedorId)
    if (novoVendedorId) await deleteTestUser(novoVendedorId)
  })

  test('não-admin é redirecionado ao tentar acessar /admin/usuarios', async ({ page }) => {
    await page.goto('/login')
    await page.getByLabel('Email').fill(vendedorEmail)
    await page.getByLabel('Senha').fill(password)
    await page.getByRole('button', { name: 'Entrar' }).click()
    await expect(page).toHaveURL('/dashboard')

    await page.goto('/admin/usuarios')
    await expect(page).toHaveURL('/dashboard')
  })

  test('admin consegue criar um novo vendedor', async ({ page }) => {
    await page.goto('/login')
    await page.getByLabel('Email').fill(adminEmail)
    await page.getByLabel('Senha').fill(password)
    await page.getByRole('button', { name: 'Entrar' }).click()
    await expect(page).toHaveURL('/dashboard')

    await page.goto('/admin/usuarios')
    const novoEmail = `criado.${Date.now()}@teste.com`
    await page.getByPlaceholder('Nome').fill('Vendedor Criado Pelo Admin')
    await page.getByPlaceholder('Email').fill(novoEmail)
    await page.getByPlaceholder('Senha inicial').fill('OutraSenha123!')
    await page.getByRole('button', { name: 'Criar vendedor' }).click()

    await expect(page.getByText('Vendedor criado.')).toBeVisible()
    await expect(page.getByText('Vendedor Criado Pelo Admin')).toBeVisible()

    const { data } = await adminClient
      .from('profiles')
      .select('id')
      .eq('nome', 'Vendedor Criado Pelo Admin')
      .single()
    novoVendedorId = data?.id
  })

  test('admin consegue desativar um vendedor pela tabela', async ({ page }) => {
    await page.goto('/login')
    await page.getByLabel('Email').fill(adminEmail)
    await page.getByLabel('Senha').fill(password)
    await page.getByRole('button', { name: 'Entrar' }).click()
    await expect(page).toHaveURL('/dashboard')

    await page.goto('/admin/usuarios')
    const linha = page.locator('tr', { hasText: 'Vendedor Sem Acesso' })
    await linha.getByRole('button', { name: 'Desativar' }).click()
    await expect(linha.getByText('Desativado')).toBeVisible()

    // reverte para não afetar os outros testes que reusam vendedorEmail
    await linha.getByRole('button', { name: 'Ativar' }).click()
    await expect(linha.getByText('Ativo')).toBeVisible()
  })
})

test.describe('desativação em sessão ativa', () => {
  const email = `sessao.${Date.now()}@teste.com`
  const password = 'SenhaForte123!'
  let userId: string

  test.beforeAll(async () => {
    const user = await createTestUser({
      email,
      password,
      nome: 'Vendedor Sessao Ativa',
      role: 'vendedor',
    })
    userId = user.id
  })

  test.afterAll(async () => {
    await deleteTestUser(userId)
  })

  test('sessão já aberta é encerrada quando o admin desativa a conta', async ({ page }) => {
    // Loga normalmente e confirma acesso ao dashboard.
    await page.goto('/login')
    await page.getByLabel('Email').fill(email)
    await page.getByLabel('Senha').fill(password)
    await page.getByRole('button', { name: 'Entrar' }).click()
    await expect(page).toHaveURL('/dashboard')

    // Admin desativa a conta por fora (via service role), simulando uma
    // ação do painel de admin enquanto o vendedor já está logado.
    await adminClient.from('profiles').update({ ativo: false }).eq('id', userId)

    // Na próxima navegação a uma rota protegida, o middleware (Task 6) deve
    // barrar o acesso mesmo com o cookie de sessão ainda presente.
    await page.goto('/dashboard')
    await expect(page).toHaveURL(/\/login\?erro=conta-desativada/)
    await expect(page.locator('form').getByRole('alert')).toHaveText(
      'Conta desativada. Fale com o administrador.'
    )

    // Confirma que o cookie de sessão foi realmente limpo no servidor: uma
    // segunda visita a /dashboard deve ser barrada novamente, e não
    // "passar" por causa de um cookie de sessão obsoleto ainda presente.
    await page.goto('/dashboard')
    await expect(page).toHaveURL(/\/login\?redirect=%2Fdashboard/)

    await adminClient.from('profiles').update({ ativo: true }).eq('id', userId)
  })
})
