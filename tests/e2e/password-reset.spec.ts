import { test, expect } from '@playwright/test'
import { createTestUser, deleteTestUser, adminClient } from './fixtures'

test.describe('redefinição de senha', () => {
  const email = `reset.${Date.now()}@teste.com`
  const senhaAntiga = 'SenhaForte123!'
  const senhaNova = 'NovaSenhaForte456!'
  let userId: string

  test.beforeAll(async () => {
    const user = await createTestUser({
      email,
      password: senhaAntiga,
      nome: 'Vendedor Reset',
      role: 'vendedor',
    })
    userId = user.id
  })

  test.afterAll(async () => {
    await deleteTestUser(userId)
  })

  test('usuário consegue definir uma nova senha a partir do link do email e logar com ela', async ({
    page,
  }) => {
    const { data, error } = await adminClient.auth.admin.generateLink({
      type: 'recovery',
      email,
    })
    expect(error).toBeNull()
    if (!data?.properties) throw new Error('failed to generate recovery link')

    // `action_link` usa o fluxo implícito (tokens no fragmento da URL) por
    // padrão em links gerados via Admin API - não existe, nesse caso, um
    // code_verifier PKCE em navegador nenhum para casar com um `?code=`, já
    // que ninguém chamou resetPasswordForEmail por um navegador de verdade.
    // Por isso navegamos direto para /auth/confirm com hashed_token + type,
    // que exercita o branch verifyOtp (não-PKCE) da rota, em vez do
    // action_link em si.
    await page.goto(
      `/auth/confirm?token_hash=${data.properties.hashed_token}&type=recovery&next=/redefinir-senha`
    )
    await expect(page).toHaveURL(/\/redefinir-senha/)

    await page.getByLabel('Nova senha').fill(senhaNova)
    await page.getByRole('button', { name: 'Salvar nova senha' }).click()
    await expect(page).toHaveURL('/login')

    await page.getByLabel('Email').fill(email)
    await page.getByLabel('Senha').fill(senhaNova)
    await page.getByRole('button', { name: 'Entrar' }).click()
    await expect(page).toHaveURL('/dashboard')
  })
})
