'use client'

import { useActionState } from 'react'
import { updatePassword, type ResetPasswordState } from './actions'

const initialState: ResetPasswordState = {}

export function ResetPasswordForm() {
  const [state, formAction, pending] = useActionState(updatePassword, initialState)

  return (
    <form action={formAction} className="w-full max-w-sm space-y-4 rounded-lg bg-white p-8 shadow">
      <h1 className="text-xl font-semibold text-slate-900">Nova senha</h1>
      {state.error && (
        <p className="text-sm text-red-600" role="alert">
          {state.error}
        </p>
      )}
      <div>
        <label htmlFor="password" className="block text-sm text-slate-700">
          Nova senha
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={6}
          className="mt-1 w-full rounded border border-slate-300 px-3 py-2"
        />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded bg-slate-900 py-2 text-white disabled:opacity-50"
      >
        {pending ? 'Salvando...' : 'Salvar nova senha'}
      </button>
    </form>
  )
}
