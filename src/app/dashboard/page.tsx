import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { requireUser, toAuthClient } from '@/lib/auth/guards'

export default async function DashboardPage() {
  const supabase = await createClient()
  const result = await requireUser(toAuthClient(supabase))

  if (!result.ok) {
    redirect('/login')
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50">
      <h1 className="text-2xl font-semibold text-slate-900">
        Bem-vindo, {result.profile.nome}
      </h1>
      <p className="text-slate-600">O CRM completo será construído aqui em breve.</p>
      {result.profile.role === 'admin' && (
        <a href="/admin/usuarios" className="text-sm text-slate-700 underline">
          Gerenciar usuários
        </a>
      )}
    </main>
  )
}
