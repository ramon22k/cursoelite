import { config } from 'dotenv'
import { createClient } from '@supabase/supabase-js'

// `dotenv/config` por padrão só carrega `.env`, não `.env.local` - mesmo
// problema já visto em tests/e2e/fixtures.ts (Task 13).
config({ path: '.env.local' })

const [, , email, password, nome] = process.argv

if (!email || !password || !nome) {
  console.error('Uso: node scripts/bootstrap-admin.mjs <email> <senha> <nome>')
  process.exit(1)
}

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { autoRefreshToken: false, persistSession: false } }
)

const { data, error } = await supabase.auth.admin.createUser({
  email,
  password,
  email_confirm: true,
  user_metadata: { nome },
})

if (error) {
  console.error('Erro ao criar admin:', error.message)
  process.exit(1)
}

// O trigger handle_new_user() sempre cria o profile com role='vendedor';
// a promoção a admin precisa de um UPDATE explícito com a service_role key.
const { error: promoteError } = await supabase
  .from('profiles')
  .update({ role: 'admin' })
  .eq('id', data.user.id)

if (promoteError) {
  console.error('Erro ao promover usuário a admin:', promoteError.message)
  process.exit(1)
}

console.log('Admin criado com sucesso:', data.user.id)
