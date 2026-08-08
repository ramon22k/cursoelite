import type { Empresa } from '@/hooks/useEmpresa'
import type { EstadoOrcamento } from '@/components/OrcamentoEditor'
import type { Totais } from '@/lib/calc'
import { formatBRL, formatNumero } from '@/lib/format'

export default function OrcamentoDocumento({
  empresa,
  orcamento,
  totais,
}: {
  empresa: Empresa
  orcamento: EstadoOrcamento
  totais: Totais
}) {
  const dataBR = orcamento.data
    ? new Date(orcamento.data + 'T00:00:00').toLocaleDateString('pt-BR')
    : ''

  return (
    <div className="print-only text-sm text-black">
      <header className="flex items-start justify-between border-b pb-3 mb-4">
        <div className="flex items-center gap-3">
          {empresa.logoDataUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={empresa.logoDataUrl} alt="Logo" className="h-16 object-contain" />
          )}
          <div>
            <p className="font-bold text-base">{empresa.nome}</p>
            {empresa.cnpj && <p>CNPJ: {empresa.cnpj}</p>}
            {empresa.endereco && <p>{empresa.endereco}</p>}
            <p>{[empresa.telefone, empresa.email].filter(Boolean).join(' · ')}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="font-bold">Orçamento {orcamento.numero}</p>
          <p>{dataBR}</p>
        </div>
      </header>

      <section className="mb-4">
        <p className="font-semibold">Cliente</p>
        <p>{orcamento.cliente.nome}</p>
        <p>{[orcamento.cliente.documento, orcamento.cliente.contato].filter(Boolean).join(' · ')}</p>
      </section>

      <table className="w-full border-collapse mb-4">
        <thead>
          <tr className="border-b text-left">
            <th className="py-1">Item</th>
            <th className="py-1 text-right">Qtd/Medidas</th>
            <th className="py-1 text-right">Valor do m²</th>
            <th className="py-1 text-right">Valor</th>
          </tr>
        </thead>
        <tbody>
          {orcamento.itens.map((item, i) => (
            <tr key={i} className="border-b align-top">
              <td className="py-1">{item.nome || '—'}</td>
              <td className="py-1 text-right">
                {item.tipo === 'm2'
                  ? `${formatNumero(item.comprimento)}×${formatNumero(item.altura)} m · ${item.qtdChapas} ch · ${formatNumero(totais.itens[i]?.area ?? 0)} m²`
                  : `${item.qtd} chapa(s)`}
              </td>
              <td className="py-1 text-right">
                {item.tipo === 'm2' ? formatBRL(item.precoM2) : '—'}
              </td>
              <td className="py-1 text-right">{formatBRL(totais.itens[i]?.valor ?? 0)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="ml-auto w-64">
        <Linha rotulo="Produtos" valor={formatBRL(totais.produtos)} />
        <Linha rotulo="Desconto" valor={`- ${formatBRL(totais.descontoValor)}`} />
        <Linha rotulo="Frete" valor={formatBRL(totais.frete)} />
        <Linha rotulo="Seguro" valor={formatBRL(totais.seguro)} />
        <Linha rotulo="Custos adicionais" valor={formatBRL(totais.custosAdicionais)} />
        <Linha rotulo="IPI" valor={formatBRL(totais.ipi)} />
        <div className="flex justify-between border-t font-bold py-1">
          <span>Total</span><span>{formatBRL(totais.total)}</span>
        </div>
      </div>

      <footer className="mt-6 border-t pt-3">
        {orcamento.rodape.validadeDias && <p>Validade: {orcamento.rodape.validadeDias} dias</p>}
        {orcamento.rodape.condicaoPagamento && <p>Pagamento: {orcamento.rodape.condicaoPagamento}</p>}
        {orcamento.rodape.prazoEntrega && <p>Prazo de entrega: {orcamento.rodape.prazoEntrega}</p>}
        {orcamento.rodape.observacoes && <p className="mt-2 whitespace-pre-wrap">{orcamento.rodape.observacoes}</p>}
      </footer>
    </div>
  )
}

function Linha({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <div className="flex justify-between py-0.5">
      <span>{rotulo}</span><span>{valor}</span>
    </div>
  )
}
