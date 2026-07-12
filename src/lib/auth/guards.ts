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

// O client real do @supabase/ssr é estruturalmente compatível com
// `AuthClient` em tempo de execução, mas comparar os dois tipos bate num
// TS2589 ("type instantiation excessively deep") por causa da profundidade
// genérica do builder do PostgREST — nenhuma reformulação de `AuthClient`
// evita isso (tentado: sintaxe de método para checagem bivariante,
// `PromiseLike` no lugar de `Promise` — nenhum dos dois resolve o TS2589).
// Centralizado aqui como único ponto de asserção, em vez de repetir
// `as unknown as AuthClient` em cada página que chama requireUser/requireAdmin.
export function toAuthClient(supabase: unknown): AuthClient {
  return supabase as AuthClient
}
