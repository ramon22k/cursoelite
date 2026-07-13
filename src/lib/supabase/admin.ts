import 'server-only'
import { createClient as createSupabaseClient } from '@supabase/supabase-js'

// Usa a service_role key — só pode ser importado em código de servidor
// (Server Actions / Route Handlers), nunca em Client Components.
export function createAdminClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  )
}
