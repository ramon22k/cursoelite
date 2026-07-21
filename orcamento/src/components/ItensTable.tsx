'use client'

import type { Item } from '@/lib/calc'
import { areaItem, valorItem } from '@/lib/calc'
import { formatBRL, formatNumero, parseNumero } from '@/lib/format'

export type ItemComId = Item & { id: string }

export const ITEM_M2_NOVO: Item = {
  tipo: 'm2', nome: '', comprimento: 0, altura: 0, qtdChapas: 1, precoM2: 0, ipiPercent: 0,
}
export const ITEM_CHAPA_NOVO: Item = {
  tipo: 'chapa', nome: '', qtd: 1, precoChapa: 0, ipiPercent: 0,
}

function novoId(): string {
  return typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

export default function ItensTable({
  itens,
  onChange,
}: {
  itens: ItemComId[]
  onChange: (itens: ItemComId[]) => void
}) {
  const input = 'border rounded px-2 py-1 w-full'

  function atualizar(idx: number, patch: Partial<Item>) {
    onChange(itens.map((it, i) => (i === idx ? ({ ...it, ...patch } as ItemComId) : it)))
  }
  function trocarTipo(idx: number, tipo: Item['tipo']) {
    const base = tipo === 'm2' ? ITEM_M2_NOVO : ITEM_CHAPA_NOVO
    onChange(itens.map((it, i) => (i === idx ? { ...base, id: it.id, nome: it.nome, ipiPercent: it.ipiPercent } : it)))
  }
  function remover(idx: number) {
    onChange(itens.filter((_, i) => i !== idx))
  }

  return (
    <div className="no-print border rounded p-4">
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-semibold">Itens</h2>
        <div className="flex gap-2">
          <button type="button" className="border rounded px-3 py-1" onClick={() => onChange([...itens, { ...ITEM_M2_NOVO, id: novoId() }])}>
            + Item por m²
          </button>
          <button type="button" className="border rounded px-3 py-1" onClick={() => onChange([...itens, { ...ITEM_CHAPA_NOVO, id: novoId() }])}>
            + Chapa inteira
          </button>
        </div>
      </div>

      <div className="grid gap-4">
        {itens.map((item, idx) => (
          <div key={item.id} className="border rounded p-3 grid gap-2">
            <div className="flex items-center gap-2">
              <select
                className="border rounded px-2 py-1"
                value={item.tipo}
                onChange={(e) => trocarTipo(idx, e.target.value as Item['tipo'])}
              >
                <option value="m2">Por m²</option>
                <option value="chapa">Chapa inteira</option>
              </select>
              <input
                className={input}
                placeholder="Nome do material"
                value={item.nome}
                onChange={(e) => atualizar(idx, { nome: e.target.value })}
              />
              <button type="button" className="border rounded px-3 py-1" onClick={() => remover(idx)}>
                Remover
              </button>
            </div>

            {item.tipo === 'm2' ? (
              <div className="grid gap-2 sm:grid-cols-5">
                <label className="grid gap-1 text-sm">Comprimento (m)
                  <input className={input} inputMode="decimal" defaultValue={formatNumero(item.comprimento)}
                    onChange={(e) => atualizar(idx, { comprimento: parseNumero(e.target.value) })} />
                </label>
                <label className="grid gap-1 text-sm">Altura (m)
                  <input className={input} inputMode="decimal" defaultValue={formatNumero(item.altura)}
                    onChange={(e) => atualizar(idx, { altura: parseNumero(e.target.value) })} />
                </label>
                <label className="grid gap-1 text-sm">Qtd. chapas
                  <input className={input} inputMode="numeric" defaultValue={String(item.qtdChapas)}
                    onChange={(e) => atualizar(idx, { qtdChapas: parseNumero(e.target.value) })} />
                </label>
                <label className="grid gap-1 text-sm">Preço do m²
                  <input className={input} inputMode="decimal" defaultValue={formatNumero(item.precoM2)}
                    onChange={(e) => atualizar(idx, { precoM2: parseNumero(e.target.value) })} />
                </label>
                <label className="grid gap-1 text-sm">IPI %
                  <input className={input} inputMode="decimal" defaultValue={formatNumero(item.ipiPercent)}
                    onChange={(e) => atualizar(idx, { ipiPercent: parseNumero(e.target.value) })} />
                </label>
              </div>
            ) : (
              <div className="grid gap-2 sm:grid-cols-3">
                <label className="grid gap-1 text-sm">Qtd.
                  <input className={input} inputMode="numeric" defaultValue={String(item.qtd)}
                    onChange={(e) => atualizar(idx, { qtd: parseNumero(e.target.value) })} />
                </label>
                <label className="grid gap-1 text-sm">Preço por chapa
                  <input className={input} inputMode="decimal" defaultValue={formatNumero(item.precoChapa)}
                    onChange={(e) => atualizar(idx, { precoChapa: parseNumero(e.target.value) })} />
                </label>
                <label className="grid gap-1 text-sm">IPI %
                  <input className={input} inputMode="decimal" defaultValue={formatNumero(item.ipiPercent)}
                    onChange={(e) => atualizar(idx, { ipiPercent: parseNumero(e.target.value) })} />
                </label>
              </div>
            )}

            <p className="text-sm text-right text-gray-600">
              {item.tipo === 'm2' && <>Área: {formatNumero(areaItem(item))} m² · </>}
              Valor: {formatBRL(valorItem(item))}
            </p>
          </div>
        ))}
        {itens.length === 0 && <p className="text-sm text-gray-500">Nenhum item ainda. Adicione um acima.</p>}
      </div>
    </div>
  )
}
