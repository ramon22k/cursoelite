'use client'

export type Rodape = {
  validadeDias: string
  condicaoPagamento: string
  prazoEntrega: string
  observacoes: string
}

export default function RodapeForm({
  rodape,
  onChange,
}: {
  rodape: Rodape
  onChange: (r: Rodape) => void
}) {
  const input = 'border rounded px-2 py-1 w-full'
  return (
    <fieldset className="no-print border rounded p-4 grid gap-3 sm:grid-cols-2">
      <legend className="font-semibold px-1">Condições</legend>
      <label className="grid gap-1 text-sm">Validade (dias)
        <input className={input} inputMode="numeric" value={rodape.validadeDias}
          onChange={(e) => onChange({ ...rodape, validadeDias: e.target.value })} />
      </label>
      <label className="grid gap-1 text-sm">Condição de pagamento
        <input className={input} value={rodape.condicaoPagamento}
          onChange={(e) => onChange({ ...rodape, condicaoPagamento: e.target.value })} />
      </label>
      <label className="grid gap-1 text-sm">Prazo de entrega
        <input className={input} value={rodape.prazoEntrega}
          onChange={(e) => onChange({ ...rodape, prazoEntrega: e.target.value })} />
      </label>
      <label className="grid gap-1 text-sm sm:col-span-2">Observações
        <textarea className={input} rows={3} value={rodape.observacoes}
          onChange={(e) => onChange({ ...rodape, observacoes: e.target.value })} />
      </label>
    </fieldset>
  )
}
