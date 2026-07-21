'use client'

import type { Empresa } from '@/hooks/useEmpresa'

export default function EmpresaConfig({
  empresa,
  onChange,
}: {
  empresa: Empresa
  onChange: (e: Empresa) => void
}) {
  function set<K extends keyof Empresa>(campo: K, valor: Empresa[K]) {
    onChange({ ...empresa, [campo]: valor })
  }

  function onLogo(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => set('logoDataUrl', String(reader.result))
    reader.readAsDataURL(file)
  }

  const input = 'border rounded px-2 py-1 w-full'

  return (
    <details className="no-print border rounded p-4">
      <summary className="font-semibold cursor-pointer">Configurações da empresa</summary>
      <div className="grid gap-3 mt-3 sm:grid-cols-2">
        <label className="grid gap-1">Nome
          <input className={input} value={empresa.nome} onChange={(e) => set('nome', e.target.value)} />
        </label>
        <label className="grid gap-1">CNPJ
          <input className={input} value={empresa.cnpj} onChange={(e) => set('cnpj', e.target.value)} />
        </label>
        <label className="grid gap-1">Endereço
          <input className={input} value={empresa.endereco} onChange={(e) => set('endereco', e.target.value)} />
        </label>
        <label className="grid gap-1">Telefone
          <input className={input} value={empresa.telefone} onChange={(e) => set('telefone', e.target.value)} />
        </label>
        <label className="grid gap-1">E-mail
          <input className={input} value={empresa.email} onChange={(e) => set('email', e.target.value)} />
        </label>
        <label className="grid gap-1">Logo
          <input type="file" accept="image/*" onChange={onLogo} />
        </label>
      </div>
      {empresa.logoDataUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={empresa.logoDataUrl} alt="Logo" className="mt-3 h-16 object-contain" />
      )}
    </details>
  )
}
