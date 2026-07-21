'use client'

import type { Totais } from '@/lib/calc'
import { formatBRL } from '@/lib/format'

export default function ResumoTotais({ totais }: { totais: Totais }) {
  const linha = 'flex justify-between py-1'
  return (
    <div className="no-print border rounded p-4 sm:sticky sm:top-4 h-fit">
      <h2 className="font-semibold mb-2">Resumo</h2>
      <div className={linha}><span>Produtos</span><span>{formatBRL(totais.produtos)}</span></div>
      <div className={linha}><span>Desconto</span><span>- {formatBRL(totais.descontoValor)}</span></div>
      <div className={linha}><span>Frete</span><span>{formatBRL(totais.frete)}</span></div>
      <div className={linha}><span>Seguro</span><span>{formatBRL(totais.seguro)}</span></div>
      <div className={linha}><span>Custos adicionais</span><span>{formatBRL(totais.custosAdicionais)}</span></div>
      <div className={linha}><span>IPI</span><span>{formatBRL(totais.ipi)}</span></div>
      <div className="flex justify-between py-2 mt-2 border-t font-bold text-lg">
        <span>Total</span><span data-testid="total">{formatBRL(totais.total)}</span>
      </div>
    </div>
  )
}
