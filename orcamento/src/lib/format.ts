const brl = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

// Intl usa NBSP (U+00A0) como separador; normalizamos para espaço comum
// para o resultado ser determinístico e não vazar NBSP para a UI/PDF.
function semNbsp(s: string): string {
  return s.replace(/\u00A0/g, ' ')
}

export function formatBRL(valor: number): string {
  return semNbsp(brl.format(Number.isFinite(valor) ? valor : 0))
}

export function formatNumero(valor: number, casas = 2): string {
  return semNbsp(
    new Intl.NumberFormat('pt-BR', {
      minimumFractionDigits: casas,
      maximumFractionDigits: casas,
    }).format(Number.isFinite(valor) ? valor : 0),
  )
}

export function parseNumero(texto: string): number {
  if (!texto) return 0
  const limpo = texto
    .trim()
    .replace(/\./g, '')
    .replace(',', '.')
    .replace(/[^0-9.\-]/g, '')
  const n = parseFloat(limpo)
  return Number.isFinite(n) ? n : 0
}
