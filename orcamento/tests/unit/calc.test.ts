import { describe, it, expect } from 'vitest'
import { areaItem, valorItem, calcularOrcamento, type Orcamento } from '@/lib/calc'

describe('areaItem / valorItem', () => {
  it('m²: área = comprimento × altura × qtdChapas e valor = área × preçoM2', () => {
    const item = { tipo: 'm2', nome: 'Granito', comprimento: 2, altura: 1, qtdChapas: 5, precoM2: 100, ipiPercent: 0 } as const
    expect(areaItem(item)).toBeCloseTo(10, 6)
    expect(valorItem(item)).toBeCloseTo(1000, 6)
  })

  it('chapa: área = 0 e valor = qtd × precoChapa', () => {
    const item = { tipo: 'chapa', nome: 'Mármore', qtd: 3, precoChapa: 500, ipiPercent: 0 } as const
    expect(areaItem(item)).toBe(0)
    expect(valorItem(item)).toBeCloseTo(1500, 6)
  })
})

describe('calcularOrcamento — exemplo de referência do spec (R$ 2.073,50)', () => {
  const orcamento: Orcamento = {
    itens: [
      { tipo: 'm2', nome: 'Item 1', comprimento: 10, altura: 1, qtdChapas: 1, precoM2: 100, ipiPercent: 5 },
      { tipo: 'm2', nome: 'Item 2', comprimento: 5, altura: 1, qtdChapas: 1, precoM2: 200, ipiPercent: 0 },
    ],
    fretePercent: 3,
    seguroPercent: 1,
    custosAdicionais: 50,
    desconto: { tipo: 'percent', valor: 5 },
  }
  const t = calcularOrcamento(orcamento)

  it('produtos = 2000', () => expect(t.produtos).toBeCloseTo(2000, 2))
  it('descontoValor = 100', () => expect(t.descontoValor).toBeCloseTo(100, 2))
  it('produtosComDesconto = 1900', () => expect(t.produtosComDesconto).toBeCloseTo(1900, 2))
  it('frete = 57', () => expect(t.frete).toBeCloseTo(57, 2))
  it('seguro = 19', () => expect(t.seguro).toBeCloseTo(19, 2))
  it('ipi = 47.5 (só item 1, já com desconto)', () => expect(t.ipi).toBeCloseTo(47.5, 2))
  it('total = 2073.5', () => expect(t.total).toBeCloseTo(2073.5, 2))
})

describe('calcularOrcamento — casos de borda', () => {
  it('desconto por valor fixo', () => {
    const t = calcularOrcamento({
      itens: [{ tipo: 'm2', nome: 'X', comprimento: 1, altura: 1, qtdChapas: 1, precoM2: 1000, ipiPercent: 0 }],
      fretePercent: 0, seguroPercent: 0, custosAdicionais: 0,
      desconto: { tipo: 'valor', valor: 200 },
    })
    expect(t.produtosComDesconto).toBeCloseTo(800, 2)
    expect(t.total).toBeCloseTo(800, 2)
  })

  it('produtos = 0 não quebra (fator = 1, total = custos adicionais)', () => {
    const t = calcularOrcamento({
      itens: [], fretePercent: 5, seguroPercent: 5, custosAdicionais: 30,
      desconto: { tipo: 'percent', valor: 10 },
    })
    expect(t.produtos).toBe(0)
    expect(t.total).toBeCloseTo(30, 2)
  })

  it('desconto não pode passar do valor dos produtos', () => {
    const t = calcularOrcamento({
      itens: [{ tipo: 'chapa', nome: 'Y', qtd: 1, precoChapa: 100, ipiPercent: 0 }],
      fretePercent: 0, seguroPercent: 0, custosAdicionais: 0,
      desconto: { tipo: 'valor', valor: 500 },
    })
    expect(t.descontoValor).toBeCloseTo(100, 2)
    expect(t.produtosComDesconto).toBeCloseTo(0, 2)
    expect(t.total).toBeCloseTo(0, 2)
  })
})
