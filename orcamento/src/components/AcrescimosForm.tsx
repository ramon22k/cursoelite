'use client'

import type { Desconto } from '@/lib/calc'
import { formatNumero, parseNumero } from '@/lib/format'

export type Acrescimos = {
  fretePercent: number
  seguroPercent: number
  custosAdicionais: number
  desconto: Desconto
}

export default function AcrescimosForm({
  valor,
  onChange,
}: {
  valor: Acrescimos
  onChange: (a: Acrescimos) => void
}) {
  const input = 'border rounded px-2 py-1 w-full'
  return (
    <fieldset className="no-print border rounded p-4 grid gap-3 sm:grid-cols-4">
      <legend className="font-semibold px-1">Acréscimos e desconto</legend>
      <label className="grid gap-1 text-sm">Frete %
        <input className={input} inputMode="decimal" defaultValue={formatNumero(valor.fretePercent)}
          onChange={(e) => onChange({ ...valor, fretePercent: parseNumero(e.target.value) })} />
      </label>
      <label className="grid gap-1 text-sm">Seguro %
        <input className={input} inputMode="decimal" defaultValue={formatNumero(valor.seguroPercent)}
          onChange={(e) => onChange({ ...valor, seguroPercent: parseNumero(e.target.value) })} />
      </label>
      <label className="grid gap-1 text-sm">Custos adicionais (R$)
        <input className={input} inputMode="decimal" defaultValue={formatNumero(valor.custosAdicionais)}
          onChange={(e) => onChange({ ...valor, custosAdicionais: parseNumero(e.target.value) })} />
      </label>
      <div className="grid gap-1 text-sm">
        <span>Desconto</span>
        <div className="flex gap-1">
          <select className="border rounded px-2 py-1"
            value={valor.desconto.tipo}
            onChange={(e) => onChange({ ...valor, desconto: { ...valor.desconto, tipo: e.target.value as Desconto['tipo'] } })}>
            <option value="percent">%</option>
            <option value="valor">R$</option>
          </select>
          <input className={input} inputMode="decimal" defaultValue={formatNumero(valor.desconto.valor)}
            onChange={(e) => onChange({ ...valor, desconto: { ...valor.desconto, valor: parseNumero(e.target.value) } })} />
        </div>
      </div>
    </fieldset>
  )
}
