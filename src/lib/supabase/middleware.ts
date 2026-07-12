import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

const PROTECTED_PREFIXES = ['/dashboard', '/admin']

export function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PREFIXES.some((prefix) => pathname.startsWith(prefix))
}

// Constrói o redirect preservando os cookies acumulados em `base` (ex: os
// cookies de sessão limpos por um signOut()). NextResponse.redirect(...)
// cria um objeto novo, então sem isso os cookies definidos por setAll()
// seriam descartados silenciosamente.
function redirectPreservingCookies(url: URL, base: NextResponse) {
  const redirectResponse = NextResponse.redirect(url)
  base.cookies.getAll().forEach((cookie) => redirectResponse.cookies.set(cookie))
  return redirectResponse
}

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          response = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!isProtectedPath(request.nextUrl.pathname)) {
    return response
  }

  if (!user) {
    const redirectUrl = new URL('/login', request.url)
    redirectUrl.searchParams.set('redirect', request.nextUrl.pathname)
    return redirectPreservingCookies(redirectUrl, response)
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('ativo')
    .eq('id', user.id)
    .single()

  if (!profile?.ativo) {
    await supabase.auth.signOut()
    const redirectUrl = new URL('/login', request.url)
    redirectUrl.searchParams.set('erro', 'conta-desativada')
    return redirectPreservingCookies(redirectUrl, response)
  }

  return response
}
