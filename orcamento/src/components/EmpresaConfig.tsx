'use client'

import { useState } from 'react'
import type { Empresa } from '@/hooks/useEmpresa'

export default function EmpresaConfig({
  empresa,
  onChange,
}: {
  empresa: Empresa
  onChange: (e: Empresa) => boolean | void
}) {
  const [erroSalvar, setErroSalvar] = useState(false)

  function set<K extends keyof Empresa>(campo: K, valor: Empresa[K]) {
    const ok = onChange({ ...empresa, [campo]: valor })
    setErroSalvar(ok === false)
  }

  function onLogo(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        const max = 480
        const escala = Math.min(1, max / Math.max(img.width, img.height))
        const w = Math.max(1, Math.round(img.width * escala))
        const h = Math.max(1, Math.round(img.height * escala))
        const canvas = document.createElement('canvas')
        canvas.width = w
        canvas.height = h
        const ctx = canvas.getContext('2d')
        const dataUrl = ctx
          ? (ctx.drawImage(img, 0, 0, w, h), canvas.toDataURL('image/png'))
          : String(reader.result)
        const ok = onChange({ ...empresa, logoDataUrl: dataUrl })
        setErroSalvar(ok === false)
      }
      img.onerror = () => setErroSalvar(true)
      img.src = String(reader.result)
    }
    reader.onerror = () => setErroSalvar(true)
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
      {erroSalvar && (
        <p className="mt-2 text-sm text-red-600">
          Não foi possível salvar no navegador (imagem muito grande?). Tente um logo menor.
        </p>
      )}
    </details>
  )
}
