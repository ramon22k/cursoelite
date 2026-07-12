import { describe, it, expect } from 'vitest'
import { mapAuthError } from '@/lib/auth/errors'

describe('mapAuthError', () => {
  it('maps invalid credentials to a Portuguese message', () => {
    expect(mapAuthError('Invalid login credentials')).toBe('Email ou senha incorretos.')
  })

  it('falls back to a generic message for unknown errors', () => {
    expect(mapAuthError('Network timeout')).toBe(
      'Não foi possível entrar. Tente novamente em instantes.'
    )
  })
})
