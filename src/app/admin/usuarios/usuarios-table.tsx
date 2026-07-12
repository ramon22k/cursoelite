'use client'

import { useActionState, useState, useTransition } from 'react'
import { createVendedor, toggleAtivo, type CreateVendedorState } from './actions'

type Usuario = { id: string; nome: string; role: string; ativo: boolean }

const initialState: CreateVendedorState = {}

export function UsuariosTable({ usuarios }: { usuarios: Usuario[] }) {
  const [state, formAction, pending] = useActionState(createVendedor, initialState)
  const [isToggling, startTransition] = useTransition()
  const [toggleError, setToggleError] = useState<string | null>(null)

  function handleToggle(userId: string, novoAtivo: boolean) {
    setToggleError(null)
    startTransition(async () => {
      const result = await toggleAtivo(userId, novoAtivo)
      if (result.error) setToggleError(result.error)
    })
  }

  return (
    <div className="mt-6 space-y-6">
      <form action={formAction} className="space-y-3 rounded border border-slate-200 p-4">
        <h2 className="font-medium text-slate-900">Criar vendedor</h2>
        {state.error && (
          <p className="text-sm text-red-600" role="alert">
            {state.error}
          </p>
        )}
        {state.success && <p className="text-sm text-green-600">Vendedor criado.</p>}
        <input
          name="nome"
          placeholder="Nome"
          required
          className="w-full rounded border border-slate-300 px-3 py-2"
        />
        <input
          name="email"
          type="email"
          placeholder="Email"
          required
          className="w-full rounded border border-slate-300 px-3 py-2"
        />
        <input
          name="password"
          type="password"
          placeholder="Senha inicial"
          required
          minLength={6}
          className="w-full rounded border border-slate-300 px-3 py-2"
        />
        <button
          type="submit"
          disabled={pending}
          className="rounded bg-slate-900 px-4 py-2 text-white disabled:opacity-50"
        >
          {pending ? 'Criando...' : 'Criar vendedor'}
        </button>
      </form>

      {toggleError && (
        <p className="text-sm text-red-600" role="alert">
          {toggleError}
        </p>
      )}

      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200">
            <th className="py-2">Nome</th>
            <th className="py-2">Papel</th>
            <th className="py-2">Status</th>
            <th className="py-2"></th>
          </tr>
        </thead>
        <tbody>
          {usuarios.map((usuario) => (
            <tr key={usuario.id} className="border-b border-slate-100">
              <td className="py-2">{usuario.nome}</td>
              <td className="py-2">{usuario.role}</td>
              <td className="py-2">{usuario.ativo ? 'Ativo' : 'Desativado'}</td>
              <td className="py-2">
                <button
                  onClick={() => handleToggle(usuario.id, !usuario.ativo)}
                  disabled={isToggling}
                  className="text-sm text-slate-600 underline disabled:opacity-50"
                >
                  {usuario.ativo ? 'Desativar' : 'Ativar'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
