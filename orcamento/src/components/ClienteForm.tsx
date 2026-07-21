'use client'

export type Cliente = { nome: string; documento: string; contato: string }

export default function ClienteForm({
  cliente,
  onChange,
}: {
  cliente: Cliente
  onChange: (c: Cliente) => void
}) {
  const input = 'border rounded px-2 py-1 w-full'
  return (
    <fieldset className="no-print border rounded p-4 grid gap-3 sm:grid-cols-3">
      <legend className="font-semibold px-1">Cliente</legend>
      <label className="grid gap-1">Nome
        <input className={input} value={cliente.nome} onChange={(e) => onChange({ ...cliente, nome: e.target.value })} />
      </label>
      <label className="grid gap-1">CNPJ/CPF
        <input className={input} value={cliente.documento} onChange={(e) => onChange({ ...cliente, documento: e.target.value })} />
      </label>
      <label className="grid gap-1">Contato
        <input className={input} value={cliente.contato} onChange={(e) => onChange({ ...cliente, contato: e.target.value })} />
      </label>
    </fieldset>
  )
}
