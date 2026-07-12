'use client'

import { useActionState } from 'react'
import { requestPasswordReset, type ForgotPasswordState } from './actions'

const initialState: ForgotPasswordState = {}

export function ForgotPasswordForm() {
  const [state, formAction, pending] = useActionState(requestPasswordReset, initialState)

  return (
    <form action={formAction} className="w-full max-w-sm space-y-4 rounded-lg bg-white p-8 shadow">
      <h1 className="text-xl font-semibold text-slate-900">Esqueci minha senha</h1>
      {state.message && <p className="text-sm text-slate-700">{state.message}</p>}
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
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded bg-slate-900 py-2 text-white disabled:opacity-50"
      >
        {pending ? 'Enviando...' : 'Enviar link de redefinição'}
      </button>
    </form>
  )
}
