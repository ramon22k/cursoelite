'use client'

import { useActionState } from 'react'
import { login, type LoginState } from './actions'

const initialState: LoginState = {}

export function LoginForm({
  redirectTo,
  sessionError,
}: {
  redirectTo: string
  sessionError?: string
}) {
  const [state, formAction, pending] = useActionState(login, initialState)
  const errorMessage = state.error ?? sessionError

  return (
    <form action={formAction} className="w-full max-w-sm space-y-4 rounded-lg bg-white p-8 shadow">
      <h1 className="text-xl font-semibold text-slate-900">Entrar</h1>
      {errorMessage && (
        <p className="text-sm text-red-600" role="alert">
          {errorMessage}
        </p>
      )}
      <input type="hidden" name="redirect" value={redirectTo} />
      <div>
        <label htmlFor="email" className="block text-sm text-slate-700">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          className="mt-1 w-full rounded border border-slate-300 px-3 py-2"
        />
      </div>
      <div>
        <label htmlFor="password" className="block text-sm text-slate-700">
          Senha
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          className="mt-1 w-full rounded border border-slate-300 px-3 py-2"
        />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded bg-slate-900 py-2 text-white disabled:opacity-50"
      >
        {pending ? 'Entrando...' : 'Entrar'}
      </button>
      <a href="/esqueci-senha" className="block text-center text-sm text-slate-600">
        Esqueci minha senha
      </a>
    </form>
  )
}
