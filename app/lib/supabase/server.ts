import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { isSupabaseConfigured, supabaseUrl, supabaseAnonKey } from './config'
import { createFallbackClient } from './fallback'

export async function createClient() {
  if (!isSupabaseConfigured()) {
    // Fallback fluide : l'application fonctionne sans Supabase renseigné.
    return createFallbackClient()
  }

  const cookieStore = await cookies()

  return createServerClient(
    supabaseUrl(),
    supabaseAnonKey(),
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // Ignoré dans les Server Components
          }
        },
      },
    }
  )
}