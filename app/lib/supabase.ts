import { createClient } from '@supabase/supabase-js'
import { isSupabaseConfigured, supabaseUrl, supabaseAnonKey } from './supabase/config'

// Client legacy conservé pour compatibilité. Retourne null si les clés
// Supabase ne sont pas encore renseignées (aucun crash au chargement).
export const supabase = isSupabaseConfigured()
  ? createClient(supabaseUrl(), supabaseAnonKey())
  : null