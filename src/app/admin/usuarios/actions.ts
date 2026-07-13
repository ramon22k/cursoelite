'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { requireAdmin, toAuthClient } from '@/lib/auth/guards'

export type CreateVendedorState = { error?: string; success?: boolean }

export async function createVendedor(
  _prevState: CreateVendedorState,
  formData: FormData
): Promise<CreateVendedorState> {
  const supabase = await createClient()
  const guard = await requireAdmin(toAuthClient(supabase))
  if (!guard.ok) {
    return { error: 'Acesso negado.' }
  }

  const nome = String(formData.get('nome') ?? '')
  const email = String(formData.get('email') ?? '')
  const password = String(formData.get('password') ?? '')

  const admin = createAdminClient()
  const { error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { nome, role: 'vendedor' },
  })

  if (error) {
    const message = error.message.toLowerCase().includes('already been registered')
      ? 'Já existe uma conta com esse email.'
      : 'Não foi possível criar o usuário.'
    return { error: message }
  }

  revalidatePath('/admin/usuarios')
  return { success: true }
}

export type ToggleAtivoState = { error?: string }

export async function toggleAtivo(userId: string, ativo: boolean): Promise<ToggleAtivoState> {
  const supabase = await createClient()
  const guard = await requireAdmin(toAuthClient(supabase))
  if (!guard.ok) return { error: 'Acesso negado.' }

  if (userId === guard.profile.id && ativo === false) {
    return { error: 'Você não pode desativar sua própria conta.' }
  }

  const { error } = await supabase.from('profiles').update({ ativo }).eq('id', userId)
  if (error) {
    return { error: 'Não foi possível atualizar o status do usuário.' }
  }

  revalidatePath('/admin/usuarios')
  return {}
}
