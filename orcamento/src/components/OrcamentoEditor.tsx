'use client'

import { useMemo, useState } from 'react'
import type { Desconto } from '@/lib/calc'
import { calcularOrcamento } from '@/lib/calc'
import { useEmpresa } from '@/hooks/useEmpresa'
import EmpresaConfig from '@/components/EmpresaConfig'
import ClienteForm, { type Cliente } from '@/components/ClienteForm'
import ItensTable, { type ItemComId } from '@/components/ItensTable'
import AcrescimosForm from '@/components/AcrescimosForm'
import RodapeForm, { type Rodape } from '@/components/RodapeForm'
import ResumoTotais from '@/components/ResumoTotais'
import OrcamentoDocumento from '@/components/OrcamentoDocumento'

export type EstadoOrcamento = {
  numero: string
  data: string
  cliente: Cliente
  itens: ItemComId[]
  fretePercent: number
  seguroPercent: number
  custosAdicionais: number
  desconto: Desconto
  rodape: Rodape
}

const ESTADO_INICIAL: EstadoOrcamento = {
  numero: '',
  data: '',
  cliente: { nome: '', documento: '', contato: '' },
  itens: [],
  fretePercent: 0,
  seguroPercent: 0,
  custosAdicionais: 0,
  desconto: { tipo: 'percent', valor: 0 },
  rodape: { validadeDias: '15', condicaoPagamento: '', prazoEntrega: '', observacoes: '' },
}

function estadoInicial(): EstadoOrcamento {
  return { ...ESTADO_INICIAL, data: new Date().toISOString().slice(0, 10) }
}

export default function OrcamentoEditor() {
  const { empresa, setEmpresa } = useEmpresa()
  const [o, setO] = useState<EstadoOrcamento>(estadoInicial)

  const totais = useMemo(
    () =>
      calcularOrcamento({
        itens: o.itens,
        fretePercent: o.fretePercent,
        seguroPercent: o.seguroPercent,
        custosAdicionais: o.custosAdicionais,
        desconto: o.desconto,
      }),
    [o],
  )

  const input = 'border rounded px-2 py-1'

  return (
    <main className="max-w-5xl mx-auto p-4 grid gap-4 sm:grid-cols-[1fr_20rem]">
      <div className="grid gap-4">
        <header className="no-print flex flex-wrap items-end gap-4">
          <h1 className="text-2xl font-bold mr-auto">Novo orçamento</h1>
          <label className="grid gap-1 text-sm">Número
            <input className={input} value={o.numero} onChange={(e) => setO({ ...o, numero: e.target.value })} />
          </label>
          <label className="grid gap-1 text-sm">Data
            <input type="date" className={input} value={o.data} onChange={(e) => setO({ ...o, data: e.target.value })} />
          </label>
          <button type="button" className="border rounded px-4 py-2 bg-black text-white" onClick={() => window.print()}>
            Gerar PDF
          </button>
          <button type="button" className="border rounded px-4 py-2" onClick={() => { if (window.confirm('Limpar todo o orçamento?')) setO(estadoInicial()) }}>
            Limpar
          </button>
        </header>

        <EmpresaConfig empresa={empresa} onChange={setEmpresa} />
        <ClienteForm cliente={o.cliente} onChange={(cliente) => setO({ ...o, cliente })} />
        <ItensTable itens={o.itens} onChange={(itens) => setO({ ...o, itens })} />
        <AcrescimosForm
          valor={{
            fretePercent: o.fretePercent,
            seguroPercent: o.seguroPercent,
            custosAdicionais: o.custosAdicionais,
            desconto: o.desconto,
          }}
          onChange={(a) => setO({ ...o, ...a })}
        />
        <RodapeForm rodape={o.rodape} onChange={(rodape) => setO({ ...o, rodape })} />
      </div>

      <ResumoTotais totais={totais} />

      <OrcamentoDocumento empresa={empresa} orcamento={o} totais={totais} />
    </main>
  )
}
