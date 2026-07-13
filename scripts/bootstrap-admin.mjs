import 'dotenv/config'
import { createClient } from '@supabase/supabase-js'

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
  user_metadata: { nome, role: 'admin' },
})

if (error) {
  console.error('Erro ao criar admin:', error.message)
  process.exit(1)
}

console.log('Admin criado com sucesso:', data.user.id)
