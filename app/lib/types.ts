// ============================================================
// VINT'ART — Types & helpers partagés (carnets)
// ============================================================

export type Carnet = {
  id: string
  titre: string
  description: string | null
  prix: number
  image_recto: string
  image_verso: string | null
  is_star: boolean
  expires_at: string | null
  has_countdown: boolean
  countdown_end_date: string | null
  saison: string | null
  ville: string | null
  reliure: string | null
  stock: number
  created_at: string
  numero_edition: string | null
  recto_label: string | null
  verso_label: string | null
  verso_description: string | null
  devise: string | null
  categorie: string | null
  specialite: string | null
  en_avant_saison: boolean
  en_avant_specialite: boolean
}

export type CarnetSource = 'saison' | 'specialite' | 'catalogue'

/** Origine / espace de création d'un carnet (badge "Source: ..."). */
export function sourceOf(c: { categorie?: string | null }): CarnetSource {
  if (c.categorie === 'saison') return 'saison'
  if (c.categorie === 'specialite') return 'specialite'
  return 'catalogue'
}

/** Date de fin du compte à rebours (nouveau champ prioritaire + rétro-compat expires_at). */
export function countdownEndOf(c: {
  has_countdown?: boolean
  countdown_end_date?: string | null
  expires_at?: string | null
}): string | null {
  if (c.has_countdown) return c.countdown_end_date || c.expires_at || null
  // Rétro-compatibilité : anciens carnets STAR pilotés par expires_at.
  return c.expires_at || null
}

/** Vrai si l'édition limitée est arrivée à échéance (carte à masquer). */
export function isCountdownExpired(c: {
  has_countdown?: boolean
  countdown_end_date?: string | null
  expires_at?: string | null
}): boolean {
  const end = countdownEndOf(c)
  if (!end) return false
  return new Date(end).getTime() <= Date.now()
}
