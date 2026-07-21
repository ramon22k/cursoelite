import { describe, it, expect } from 'vitest'
import { formatBRL, formatNumero, parseNumero } from '@/lib/format'

describe('formatBRL', () => {
  it('formata em Real brasileiro', () => {
    expect(formatBRL(1234.5)).toBe('R$ 1.234,50')
    expect(formatBRL(0)).toBe('R$ 0,00')
  })
})

describe('formatNumero', () => {
  it('usa vírgula decimal', () => {
    expect(formatNumero(10)).toBe('10,00')
    expect(formatNumero(2.5, 2)).toBe('2,50')
  })
})

describe('parseNumero', () => {
  it('aceita formato brasileiro e vazio', () => {
    expect(parseNumero('1.234,56')).toBeCloseTo(1234.56, 2)
    expect(parseNumero('10,5')).toBeCloseTo(10.5, 2)
    expect(parseNumero('')).toBe(0)
    expect(parseNumero('abc')).toBe(0)
  })
})
