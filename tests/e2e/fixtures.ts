import { createClient } from '@supabase/supabase-js'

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
    user_metadata: { nome: opts.nome, role: opts.role },
  })
  if (error || !data.user) throw error ?? new Error('failed to create test user')

  if (opts.ativo === false) {
    await adminClient.from('profiles').update({ ativo: false }).eq('id', data.user.id)
  }

  return data.user
}

export async function deleteTestUser(userId: string) {
  await adminClient.auth.admin.deleteUser(userId)
}
