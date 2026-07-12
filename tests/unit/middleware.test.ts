import { describe, it, expect } from 'vitest'
import { isProtectedPath } from '@/lib/supabase/middleware'

describe('isProtectedPath', () => {
  it('treats /dashboard and /admin routes as protected', () => {
    expect(isProtectedPath('/dashboard')).toBe(true)
    expect(isProtectedPath('/admin/usuarios')).toBe(true)
  })

  it('treats other routes as public', () => {
    expect(isProtectedPath('/login')).toBe(false)
    expect(isProtectedPath('/esqueci-senha')).toBe(false)
  })
})
