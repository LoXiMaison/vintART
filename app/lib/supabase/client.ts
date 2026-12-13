import { createBrowserClient } from '@supabase/ssr'
import { isSupabaseConfigured, supabaseUrl, supabaseAnonKey } from './config'
import { createFallbackClient } from './fallback'

export function createClient() {
  if (!isSupabaseConfigured()) {
    // Fallback fluide : l'application fonctionne sans Supabase renseigné.
    return createFallbackClient()
  }

  return createBrowserClient(supabaseUrl(), supabaseAnonKey())
}