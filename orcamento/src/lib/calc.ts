export type ItemM2 = {
  tipo: 'm2'
  nome: string
  comprimento: number
  altura: number
  qtdChapas: number
  precoM2: number
  ipiPercent: number
}

export type ItemChapa = {
  tipo: 'chapa'
  nome: string
  qtd: number
  precoChapa: number
  ipiPercent: number
}

export type Item = ItemM2 | ItemChapa

export type Desconto = { tipo: 'percent' | 'valor'; valor: number }

export type Orcamento = {
  itens: Item[]
  fretePercent: number
  seguroPercent: number
  custosAdicionais: number
  desconto: Desconto
}

export type ItemCalculado = {
  area: number
  valor: number
  valorComDesconto: number
  ipi: number
}

export type Totais = {
  itens: ItemCalculado[]
  produtos: number
  descontoValor: number
  produtosComDesconto: number
  frete: number
  seguro: number
  custosAdicionais: number
  ipi: number
  total: number
}

export function areaItem(item: Item): number {
  return item.tipo === 'm2' ? item.comprimento * item.altura * item.qtdChapas : 0
}

export function valorItem(item: Item): number {
  return item.tipo === 'm2'
    ? item.comprimento * item.altura * item.qtdChapas * item.precoM2
    : item.qtd * item.precoChapa
}

export function calcularOrcamento(o: Orcamento): Totais {
  const produtos = o.itens.reduce((soma, item) => soma + valorItem(item), 0)

  const descontoBruto =
    o.desconto.tipo === 'percent'
      ? produtos * (o.desconto.valor / 100)
      : o.desconto.valor
  const descontoValor = Math.min(Math.max(descontoBruto, 0), produtos)

  const produtosComDesconto = produtos - descontoValor
  const fator = produtos > 0 ? produtosComDesconto / produtos : 1

  const itens: ItemCalculado[] = o.itens.map((item) => {
    const valor = valorItem(item)
    const valorComDesconto = valor * fator
    return {
      area: areaItem(item),
      valor,
      valorComDesconto,
      ipi: valorComDesconto * (item.ipiPercent / 100),
    }
  })

  const frete = produtosComDesconto * (o.fretePercent / 100)
  const seguro = produtosComDesconto * (o.seguroPercent / 100)
  const ipi = itens.reduce((soma, i) => soma + i.ipi, 0)
  const total =
    produtosComDesconto + frete + seguro + o.custosAdicionais + ipi

  return {
    itens,
    produtos,
    descontoValor,
    produtosComDesconto,
    frete,
    seguro,
    custosAdicionais: o.custosAdicionais,
    ipi,
    total,
  }
}
