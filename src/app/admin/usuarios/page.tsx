import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { requireAdmin, toAuthClient } from '@/lib/auth/guards'
import { UsuariosTable } from './usuarios-table'

export default async function AdminUsuariosPage() {
  const supabase = await createClient()
  const result = await requireAdmin(toAuthClient(supabase))

  if (!result.ok) {
    redirect(result.reason === 'forbidden' ? '/dashboard' : '/login')
  }

  const { data: usuarios } = await supabase
    .from('profiles')
    .select('id, nome, role, ativo')
    .order('created_at', { ascending: false })

  return (
    <main className="mx-auto max-w-2xl p-8">
      <h1 className="text-xl font-semibold text-slate-900">Usuários</h1>
      <UsuariosTable usuarios={usuarios ?? []} />
    </main>
  )
}
