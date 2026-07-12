'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { mapAuthError } from '@/lib/auth/errors'
import { safeRedirectPath } from '@/lib/auth/redirect'

export type LoginState = { error?: string }

export async function login(
  _prevState: LoginState,
  formData: FormData
): Promise<LoginState> {
  const email = String(formData.get('email') ?? '')
  const password = String(formData.get('password') ?? '')
  const redirectTo = safeRedirectPath(String(formData.get('redirect') || '/dashboard'))

  const supabase = await createClient()
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })

  if (error || !data.user) {
    return { error: mapAuthError(error?.message ?? '') }
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('ativo')
    .eq('id', data.user.id)
    .single()

  if (!profile?.ativo) {
    await supabase.auth.signOut()
    return { error: 'Conta desativada. Fale com o administrador.' }
  }

  redirect(redirectTo)
}
