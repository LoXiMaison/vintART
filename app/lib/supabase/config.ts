// ============================================================
// VINT'ART — Configuration Supabase (lecture sécurisée des env)
// Permet un fallback fluide quand les clés ne sont pas encore
// renseignées dans .env.local (l'app démarre sans crash).
// ============================================================

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

/** Vrai si les variables d'environnement Supabase sont renseignées. */
export function isSupabaseConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY)
}

export function supabaseUrl(): string {
  return SUPABASE_URL ?? ''
}

export function supabaseAnonKey(): string {
  return SUPABASE_ANON_KEY ?? ''
}
