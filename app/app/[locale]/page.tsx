import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { Suspense } from 'react'
import { getTranslations } from 'next-intl/server'
import { connection } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { isCountdownExpired, isProductExpired } from '@/lib/types'
import StarCard from '@/components/StarCard'
import SeasonCard from '@/components/SeasonCard'
import SpecialiteCard from '@/components/SpecialiteCard'
import VacantCard from '@/components/VacantCard'
import StarProductCard from '@/components/StarProductCard'
import ProductCard from '@/components/ProductCard'
import TestimonialsSection from '@/components/TestimonialsSection'
import PartnersSection from '@/components/PartnersSection'

export const instant = false

type Carnet = {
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
  updated_at: string | null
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

type Product = {
  id: string
  title: string
  subtitle: string | null
  description: string | null
  price: number
  devise: string | null
  category: 'carnet' | 'totebag' | 'other'
  sub_category: 'star' | 'season' | 'special' | 'standard'
  season_name: string | null
  recto_image_url: string
  verso_image_url: string | null
  is_featured: boolean
  has_countdown: boolean
  countdown_end_at: string | null
  created_at: string
  updated_at: string | null
}
function withVersion(url: string | null | undefined, version?: string | number | null) {
  if (!url || !version) return url || ''
  const sep = url.includes('?') ? '&' : '?'
  return `${url}${sep}v=${encodeURIComponent(String(version))}`
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const t = await getTranslations('accueil')
  // Route dynamique : l'accueil dépend des comptes à rebours (heure courante).
  await connection()
  const supabase = await createClient()

  const { data: allCarnets } = await supabase
    .from('carnets')
    .select('*')
    .order('created_at', { ascending: true })

  const { data: toteBagsData } = await supabase
    .from('products')
    .select('*')
    .eq('category', 'totebag')
    .order('created_at', { ascending: true })

  const { data: otherProductsData } = await supabase
    .from('products')
    .select('*')
    .eq('category', 'other')
    .order('created_at', { ascending: true })

  // Visibilité des sections (configurée dans l'admin → Liens du Footer).
  const { data: settingsData } = await supabase.from('site_settings').select('*').single()
  const sectionVisibility = (settingsData?.section_visibility as Record<string, boolean> | null) || {}
  const isSectionVisible = (key: string) => sectionVisibility[key] !== false

  const list = (allCarnets || []) as Carnet[]
  const toteList = (toteBagsData || []) as Product[]
  const otherList = (otherProductsData || []) as Product[]

  // --- Carnets (Section 2) ---
  const stars = list.filter((c) => c.is_star && !isCountdownExpired(c))

  const saisonsAvant = list.filter((c) => c.en_avant_saison && !c.is_star).slice(0, 4)
  const specialitesAvant = list.filter((c) => c.en_avant_specialite && !c.is_star).slice(0, 4)

  const saisons = saisonsAvant.length > 0
    ? saisonsAvant
    : list.filter((c) => !c.is_star && !c.en_avant_specialite).slice(0, 4)

  const specialites = specialitesAvant.length > 0
    ? specialitesAvant
    : list.filter((c) => !c.is_star && !c.en_avant_saison && !!c.specialite).slice(0, 4)

  const starSlots: (Carnet | null)[] = [...stars]
  while (starSlots.length < 3) starSlots.push(null)

  // --- Tote Bags (Section 1) ---
  const toteStars = toteList.filter((p) => p.sub_category === 'star' && !isProductExpired(p))
  const toteStarSlots: (Product | null)[] = [...toteStars]
  while (toteStarSlots.length < 2) toteStarSlots.push(null)

  const toteFeaturedAvant = toteList.filter(
    (p) => p.sub_category !== 'star' && p.is_featured && !isProductExpired(p)
  )
  const toteFeatured = toteFeaturedAvant.length > 0
    ? toteFeaturedAvant.slice(0, 4)
    : toteList.filter((p) => p.sub_category !== 'star' && !isProductExpired(p)).slice(0, 4)

  // --- Autres Produits (Section 3) ---
  const otherFeaturedAvant = otherList.filter((p) => p.is_featured)
  const otherFeatured = otherFeaturedAvant.length > 0
    ? otherFeaturedAvant.slice(0, 4)
    : otherList.slice(0, 4)

  return (
    <div className="max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-20">
      {/* ============================================================
          SECTION 1 — L'UNIVERS TOTE BAGS
          ============================================================ */}
      {isSectionVisible('totebags') && (
      <section id="tote-bags" className="scroll-mt-24 space-y-10">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="text-xs uppercase tracking-[0.3em] text-amber-400 font-semibold">
            {t('tote_surtitre')}
          </span>
          <h2 className="font-cinzel text-3xl sm:text-5xl font-bold tracking-wide text-white">
            {t('tote_title')}
          </h2>
          <p className="text-gray-400 text-xs sm:text-sm leading-relaxed">
            {t('tote_subtitle')}
          </p>
        </div>

        <Suspense
          fallback={
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {[0, 1].map((i) => (
                <div
                  key={i}
                  className="rounded-2xl bg-gray-900/40 p-5 border border-white/10 min-h-[440px] animate-pulse"
                />
              ))}
            </div>
          }
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {toteStarSlots.map((p, i) =>
              p ? (
                <StarProductCard
                  key={p.id}
                  id={p.id}
                  title={p.title}
                  subtitle={p.subtitle}
                  price={p.price}
                  devise={p.devise}
                  imageRecto={withVersion(p.recto_image_url, p.updated_at ?? p.created_at)}
                  imageVerso={p.verso_image_url ? withVersion(p.verso_image_url, p.updated_at ?? p.created_at) : null}
                  hasCountdown={p.has_countdown}
                  countdownEndAt={p.countdown_end_at}
                />
              ) : (
                <div
                  key={`tote-vacant-${i}`}
                  className="relative rounded-2xl bg-black/40 p-5 border border-dashed border-white/15 flex flex-col justify-center items-center min-h-[440px] text-center space-y-4"
                >
                  <span className="text-amber-500/40 text-2xl">✨</span>
                  <p className="text-xs text-gray-500 max-w-xs">{t('tote_vacant')}</p>
                </div>
              )
            )}
          </div>
        </Suspense>

        <div className="pt-10 border-t border-white/10">
          <div className="mb-8">
            <h3 className="font-cinzel text-2xl font-bold text-white">
              {t('tote_featured_title')}
            </h3>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {toteFeatured.map((p) => (
              <ProductCard
                key={p.id}
                id={p.id}
                title={p.title}
                categoryLabel={t('tote_featured_badge')}
                price={p.price}
                devise={p.devise}
                imageRecto={withVersion(p.recto_image_url, p.updated_at ?? p.created_at)}
              imageVerso={p.verso_image_url ? withVersion(p.verso_image_url, p.updated_at ?? p.created_at) : null}
              />
            ))}
          </div>
        </div>
      </section>
      )}

      {/* ============================================================
          SECTION 2 — L'UNIVERS CARNETS
          ============================================================ */}
      <section id="carnets" className="scroll-mt-24 space-y-10">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="text-xs uppercase tracking-[0.3em] text-amber-400 font-semibold">
            {t('hero_badge')}
          </span>
          <h2 className="font-cinzel text-3xl sm:text-5xl font-bold tracking-wide text-white">
            {t('hero_title')}
          </h2>
          <p className="text-gray-400 text-xs sm:text-sm leading-relaxed">
            {t('hero_subtitle')}
          </p>
        </div>

        {isSectionVisible('stars') && (
        <Suspense
          fallback={
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="rounded-2xl bg-gray-900/40 p-5 border border-white/10 min-h-[520px] animate-pulse"
                />
              ))}
            </div>
          }
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {starSlots.map((c, i) =>
              c ? (
                <StarCard
                  key={c.id}
                  id={c.id}
                  titre={c.titre}
                  prix={c.prix}
                  imageRecto={withVersion(c.image_recto, c.updated_at ?? c.created_at)}
imageVerso={c.image_verso ? withVersion(c.image_verso, c.updated_at ?? c.created_at) : null}
                  expiresAt={c.expires_at}
                  hasCountdown={c.has_countdown}
                  countdownEndDate={c.countdown_end_date}
                  numero={c.numero_edition || String(i + 1).padStart(3, '0')}
                  stock={c.stock}
                  rectoLabel={c.recto_label}
                  versoLabel={c.verso_label}
                  versoDescription={c.verso_description}
                  devise={c.devise}
                />
              ) : (
                <VacantCard key={`vacant-${i}`} />
              )
            )}
          </div>
        </Suspense>
        )}

      {isSectionVisible('saisons') && (
      <div className="pt-10 border-t border-white/10">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h3 className="font-cinzel text-2xl font-bold text-white">
              {t('collections_title')}
            </h3>
            <p className="text-xs text-gray-400">
              {t('collections_subtitle')}
            </p>
          </div>
          <Link
            href={`/${locale}/catalogue`}
            className="text-xs text-amber-400 flex items-center gap-1 hover:underline"
          >
            {t('voir_catalogue_short')} <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {saisons.map((c) => (
            <SeasonCard
              key={c.id}
              titre={c.titre}
              saison={c.saison || 'Collection'}
              prix={c.prix}
              devise={c.devise}
              imageRecto={withVersion(c.image_recto, c.updated_at ?? c.created_at)}
imageVerso={c.image_verso ? withVersion(c.image_verso, c.updated_at ?? c.created_at) : null}
              ville={c.ville}
            />
          ))}
        </div>
      </div>
      )}

      {isSectionVisible('specialites') && specialites.length > 0 && (
        <div className="pt-10 border-t border-white/10">
          <div className="mb-8">
            <h3 className="font-cinzel text-2xl font-bold text-white">
              {t('specialites_title')}
            </h3>
            <p className="text-xs text-gray-400">
              {t('specialites_subtitle')}
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {specialites.map((c) => (
              <SpecialiteCard
                key={c.id}
                titre={c.titre}
                specialite={c.specialite || 'Édition Spéciale'}
                prix={c.prix}
                devise={c.devise}
                imageRecto={withVersion(c.image_recto, c.updated_at ?? c.created_at)}
imageVerso={c.image_verso ? withVersion(c.image_verso, c.updated_at ?? c.created_at) : null}
                ville={c.ville}
              />
            ))}
          </div>
        </div>
      )}
      </section>

      {/* ============================================================
          SECTION 3 — AUTRES PRODUITS (OBJETS DÉRIVÉS)
          ============================================================ */}
      {isSectionVisible('autres') && (
      <section id="autres-produits" className="scroll-mt-24 space-y-10">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="text-xs uppercase tracking-[0.3em] text-amber-400 font-semibold">
            {t('autres_surtitre')}
          </span>
          <h2 className="font-cinzel text-3xl sm:text-5xl font-bold tracking-wide text-white">
            {t('autres_title')}
          </h2>
          <p className="text-gray-400 text-xs sm:text-sm leading-relaxed">
            {t('autres_subtitle')}
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {otherFeatured.map((p) => (
            <ProductCard
              key={p.id}
              id={p.id}
              title={p.title}
              categoryLabel={t('autres_badge')}
              price={p.price}
              devise={p.devise}
              imageRecto={withVersion(p.recto_image_url, p.updated_at ?? p.created_at)}
imageVerso={p.verso_image_url ? withVersion(p.verso_image_url, p.updated_at ?? p.created_at) : null}
            />
          ))}
        </div>
      </section>
      )}

      {/* ============================================================
          SECTION 4 — TÉMOIGNAGES & PARTENAIRES (preuve sociale)
          ============================================================ */}
      <TestimonialsSection />
      <PartnersSection />
    </div>
  )
}