import { LoginForm } from './login-form'
import { safeRedirectPath } from '@/lib/auth/redirect'

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string; erro?: string }>
}) {
  const { redirect, erro } = await searchParams

  const sessionError =
    erro === 'conta-desativada'
      ? 'Conta desativada. Fale com o administrador.'
      : undefined

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50">
      <LoginForm redirectTo={safeRedirectPath(redirect ?? '/dashboard')} sessionError={sessionError} />
    </main>
  )
}
