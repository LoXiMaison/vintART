import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import createIntlMiddleware from 'next-intl/middleware'
import { isSupabaseConfigured, supabaseUrl, supabaseAnonKey } from '@/lib/supabase/config'

const intlMiddleware = createIntlMiddleware({
  locales: ['fr', 'en'],
  defaultLocale: 'fr',
  localePrefix: 'always',
})

export async function proxy(request: NextRequest) {
  // 1. Applique la logique i18n (redirige / → /fr, gère les préfixes)
  const intlResponse = intlMiddleware(request)

  // 2. Auth Supabase — ignorée proprement si les clés ne sont pas renseignées.
  if (!isSupabaseConfigured()) {
    return intlResponse
  }

  const supabase = createServerClient(
    supabaseUrl(),
    supabaseAnonKey(),
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          cookiesToSet.forEach(({ name, value, options }) =>
            intlResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()

  // 3. Protection /admin (avec ou sans préfixe locale)
  const pathname = request.nextUrl.pathname
  const isAdminPath = pathname.includes('/admin')

  if (isAdminPath && !user) {
    const locale = pathname.split('/')[1] || 'fr'
    const url = request.nextUrl.clone()
    url.pathname = `/${locale}/login`
    return NextResponse.redirect(url)
  }

  return intlResponse
}

export const config = {
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
}