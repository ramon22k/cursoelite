import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { requireUser, toAuthClient } from '@/lib/auth/guards'
import { ResetPasswordForm } from './reset-password-form'

export default async function RedefinirSenhaPage() {
  const supabase = await createClient()
  const result = await requireUser(toAuthClient(supabase))

  if (!result.ok) {
    redirect('/esqueci-senha?erro=link-invalido')
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50">
      <ResetPasswordForm />
    </main>
  )
}
