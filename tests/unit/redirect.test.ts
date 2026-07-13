import { describe, it, expect } from 'vitest'
import { safeRedirectPath } from '@/lib/auth/redirect'

describe('safeRedirectPath', () => {
  it('accepts internal paths', () => {
    expect(safeRedirectPath('/admin/usuarios')).toBe('/admin/usuarios')
  })

  it('falls back to /dashboard for absolute URLs', () => {
    expect(safeRedirectPath('https://evil.example')).toBe('/dashboard')
  })

  it('falls back to /dashboard for protocol-relative URLs', () => {
    expect(safeRedirectPath('//evil.example')).toBe('/dashboard')
  })

  it('falls back to /dashboard for an empty value', () => {
    expect(safeRedirectPath('')).toBe('/dashboard')
  })

  it('falls back to /dashboard for a backslash after the leading slash', () => {
    expect(safeRedirectPath('/\\evil.example')).toBe('/dashboard')
  })
})
