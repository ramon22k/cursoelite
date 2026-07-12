import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { requireUser, toAuthClient } from '@/lib/auth/guards'

export default async function RootPage() {
  const supabase = await createClient()
  const result = await requireUser(toAuthClient(supabase))

  redirect(result.ok ? '/dashboard' : '/login')
}
