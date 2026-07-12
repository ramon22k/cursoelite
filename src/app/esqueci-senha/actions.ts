'use server'

import { createClient } from '@/lib/supabase/server'

export type ForgotPasswordState = { message?: string }

export async function requestPasswordReset(
  _prevState: ForgotPasswordState,
  formData: FormData
): Promise<ForgotPasswordState> {
  const email = String(formData.get('email') ?? '')
  const supabase = await createClient()

  await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/confirm?next=/redefinir-senha`,
  })

  // Mensagem genérica: não revela se o email existe ou não.
  return { message: 'Se esse email existir, enviamos um link de redefinição de senha.' }
}
