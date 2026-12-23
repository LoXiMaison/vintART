// ============================================================
// VINT'ART — Types & helpers partagés (carnets + multi-produits)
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
  updated_at?: string | null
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

// ============================================================
// MULTI-PRODUITS (Tote Bags & Autres Produits)
// ============================================================

export type ProductCategory = 'carnet' | 'totebag' | 'other'
export type ProductSubCategory = 'star' | 'season' | 'special' | 'standard'

export type Product = {
  id: string
  title: string
  subtitle: string | null
  description: string | null
  price: number
  devise: string | null
  category: ProductCategory
  sub_category: ProductSubCategory
  season_name: string | null
  recto_image_url: string
  verso_image_url: string | null
  is_featured: boolean
  has_countdown: boolean
  countdown_end_at: string | null
  created_at: string
  updated_at?: string | null
}

export type Testimonial = {
  id: string
  user_id: string | null
  author_name: string
  avatar_url: string | null
  content: string
  is_featured: boolean
  created_at: string
}

export type Partner = {
  id: string
  name: string
  role: string
  logo_url: string
  display_order: number
  created_at: string
}

export type SiteSettings = {
  id: string
  phone_number: string
  facebook_url: string
  instagram_url: string
  other_social_url: string
  updated_at: string
  /** Visibilité des sections de la vitrine (clé -> true/false). Absent = visible. */
  section_visibility?: Record<string, boolean> | null
}

/** Date de fin du compte à rebours d'un produit (Tote Bag / Autre Produit). */
export function productCountdownEnd(p: {
  has_countdown?: boolean
  countdown_end_at?: string | null
}): string | null {
  if (p.has_countdown) return p.countdown_end_at || null
  return null
}

export function isProductExpired(p: {
  has_countdown?: boolean
  countdown_end_at?: string | null
}): boolean {
  const end = productCountdownEnd(p)
  if (!end) return false
  return new Date(end).getTime() <= Date.now()
}

// ============================================================
// CATALOGUE UNIFIÉ
// ============================================================

export type CatalogItem = {
  id: string
  title: string
  subtitle: string
  description: string | null
  price: number
  devise: string
  category: ProductCategory
  subCategory: ProductSubCategory
  recto: string
  verso: string | null
  seasonName: string | null
  city: string | null
  source: CarnetSource | 'totebag' | 'other'
  created_at: string
  updated_at?: string | null
  is_star: boolean
  has_countdown: boolean
  countdown_end_at: string | null
}

export function toCatalogItem(c: Carnet): CatalogItem {
  const subCategory: ProductSubCategory = c.is_star
    ? 'star'
    : c.categorie === 'saison'
      ? 'season'
      : c.categorie === 'specialite'
        ? 'special'
        : 'standard'

  return {
    id: c.id,
    title: c.titre,
    subtitle: c.ville || c.saison || c.specialite || 'Carnet',
    description: c.description,
    price: c.prix,
    devise: c.devise || 'EUR',
    category: 'carnet',
    subCategory,
    recto: c.image_recto,
    verso: c.image_verso,
    seasonName: c.saison,
    city: c.ville,
    source: sourceOf(c),
    created_at: c.created_at,
    updated_at: c.updated_at,
    is_star: c.is_star,
    has_countdown: c.has_countdown,
    countdown_end_at: c.countdown_end_date || c.expires_at,
  }
}

export function toCatalogItemFromProduct(p: Product): CatalogItem {
  return {
    id: p.id,
    title: p.title,
    subtitle: p.subtitle || p.season_name || '',
    description: p.description,
    price: p.price,
    devise: p.devise || 'EUR',
    category: p.category,
    subCategory: p.sub_category,
    recto: p.recto_image_url,
    verso: p.verso_image_url,
    seasonName: p.season_name,
    city: null,
    source: p.category === 'totebag' ? 'totebag' : 'other',
    created_at: p.created_at,
    updated_at: p.updated_at,
    is_star: p.sub_category === 'star',
    has_countdown: p.has_countdown,
    countdown_end_at: p.countdown_end_at,
  }
}

