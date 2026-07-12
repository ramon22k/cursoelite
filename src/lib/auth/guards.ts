export type Profile = {
  id: string
  nome: string
  role: 'admin' | 'vendedor'
  ativo: boolean
}

export type GuardResult =
  | { ok: true; profile: Profile }
  | { ok: false; reason: 'unauthenticated' | 'forbidden' }

export type AuthClient = {
  auth: {
    getUser: () => Promise<{ data: { user: { id: string } | null } }>
  }
  from: (table: string) => {
    select: (columns: string) => {
      eq: (column: string, value: string) => {
        single: () => Promise<{ data: Profile | null }>
      }
    }
  }
}

export async function requireUser(supabase: AuthClient): Promise<GuardResult> {
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return { ok: false, reason: 'unauthenticated' }

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, nome, role, ativo')
    .eq('id', user.id)
    .single()

  if (!profile) return { ok: false, reason: 'unauthenticated' }
  return { ok: true, profile }
}

export async function requireAdmin(supabase: AuthClient): Promise<GuardResult> {
  const result = await requireUser(supabase)
  if (!result.ok) return result
  if (result.profile.role !== 'admin') return { ok: false, reason: 'forbidden' }
  return result
}
