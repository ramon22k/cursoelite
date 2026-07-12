import { describe, it, expect } from 'vitest'
import { requireUser, requireAdmin, type AuthClient, type Profile } from '@/lib/auth/guards'

function fakeClient(user: { id: string } | null, profile: Profile | null): AuthClient {
  return {
    auth: {
      getUser: async () => ({ data: { user } }),
    },
    from: () => ({
      select: () => ({
        eq: () => ({
          single: async () => ({ data: profile }),
        }),
      }),
    }),
  }
}

describe('requireUser', () => {
  it('returns unauthenticated when there is no session', async () => {
    const result = await requireUser(fakeClient(null, null))
    expect(result).toEqual({ ok: false, reason: 'unauthenticated' })
  })

  it('returns the profile when the session and profile exist', async () => {
    const profile: Profile = { id: '1', nome: 'Ana', role: 'vendedor', ativo: true }
    const result = await requireUser(fakeClient({ id: '1' }, profile))
    expect(result).toEqual({ ok: true, profile })
  })
})

describe('requireAdmin', () => {
  it('returns forbidden when the user is not an admin', async () => {
    const profile: Profile = { id: '1', nome: 'Ana', role: 'vendedor', ativo: true }
    const result = await requireAdmin(fakeClient({ id: '1' }, profile))
    expect(result).toEqual({ ok: false, reason: 'forbidden' })
  })

  it('returns the profile when the user is an admin', async () => {
    const profile: Profile = { id: '1', nome: 'Ana', role: 'admin', ativo: true }
    const result = await requireAdmin(fakeClient({ id: '1' }, profile))
    expect(result).toEqual({ ok: true, profile })
  })
})
