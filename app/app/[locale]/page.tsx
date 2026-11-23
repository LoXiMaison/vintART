import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { Suspense } from 'react'
import { getTranslations } from 'next-intl/server'
import { createClient } from '@/lib/supabase/server'
import StarCard from '@/components/StarCard'
import SeasonCard from '@/components/SeasonCard'
import SpecialiteCard from '@/components/SpecialiteCard'
import VacantCard from '@/components/VacantCard'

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

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const t = await getTranslations('accueil')
  const supabase = await createClient()

  const { data: allCarnets } = await supabase
    .from('carnets')
    .select('*')
    .order('created_at', { ascending: true })

  const list = (allCarnets || []) as Carnet[]

  const stars = list.filter((c) => c.is_star)

  const saisonsAvant = list.filter((c) => c.en_avant_saison && !c.is_star).slice(0, 4)
  const specialitesAvant = list.filter((c) => c.en_avant_specialite && !c.is_star).slice(0, 4)

  // Rétro-compatibilité : si l'admin n'a pas encore coché les mises en avant,
  // on conserve l'ancien affichage (tous les carnets non-star dans la grille saisons).
  const saisons = saisonsAvant.length > 0
    ? saisonsAvant
    : list.filter((c) => !c.is_star && !c.en_avant_specialite).slice(0, 4)

  const specialites = specialitesAvant.length > 0
    ? specialitesAvant
    : list.filter((c) => !c.is_star && !c.en_avant_saison && !!c.specialite).slice(0, 4)

  const starSlots: (Carnet | null)[] = [...stars]
  while (starSlots.length < 3) starSlots.push(null)

  return (
    <div className="max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-16">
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
          titre={c.titre}
          prix={c.prix}
          imageRecto={c.image_recto}
          imageVerso={c.image_verso}
          expiresAt={c.expires_at}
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
  imageRecto={c.image_recto}
  imageVerso={c.image_verso}
  ville={c.ville}
/>
          ))}
        </div>
      </div>

      {specialites.length > 0 && (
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
                imageRecto={c.image_recto}
                imageVerso={c.image_verso}
                ville={c.ville}
              />
            ))}
          </div>
        </div>
      )}

      <div className="pt-12 flex justify-center">
        <Link
          href={`/${locale}/catalogue`}
          className="group relative inline-flex items-center gap-3 px-10 py-5 rounded-full bg-gold-btn text-black font-cinzel text-lg sm:text-xl font-bold tracking-widest uppercase shadow-2xl gold-glow hover:scale-105 hover:brightness-110 transition-all duration-300"
        >
          <span className="text-2xl group-hover:rotate-12 transition-transform">✨</span>
          {t('univers_carnets')}
          <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>
    </div>
  )
}