import { config } from 'dotenv'
import { createClient } from '@supabase/supabase-js'

// A suíte de testes do Playwright roda como um processo Node comum, que
// (diferente do `next dev`/`next build`) não carrega `.env.local`
// automaticamente — e o próprio `dotenv/config` por padrão só carrega
// `.env`, não `.env.local`. Por isso o path precisa ser explícito aqui,
// para que NEXT_PUBLIC_SUPABASE_URL/SUPABASE_SERVICE_ROLE_KEY cheguem.
config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

export const adminClient = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
})

export async function createTestUser(opts: {
  email: string
  password: string
  nome: string
  role: 'admin' | 'vendedor'
  ativo?: boolean
}) {
  const { data, error } = await adminClient.auth.admin.createUser({
    email: opts.email,
    password: opts.password,
    email_confirm: true,
    user_metadata: { nome: opts.nome },
  })
  if (error || !data.user) throw error ?? new Error('failed to create test user')

  // handle_new_user() sempre cria o profile como 'vendedor', ignorando
  // qualquer role vindo do metadata (fix de segurança que impede escalação
  // de privilégio via cadastro público) - promover a admin exige este
  // UPDATE explícito, com a service_role key.
  if (opts.role === 'admin') {
    await adminClient.from('profiles').update({ role: 'admin' }).eq('id', data.user.id)
  }

  if (opts.ativo === false) {
    await adminClient.from('profiles').update({ ativo: false }).eq('id', data.user.id)
  }

  return data.user
}

export async function deleteTestUser(userId: string) {
  await adminClient.auth.admin.deleteUser(userId)
}
