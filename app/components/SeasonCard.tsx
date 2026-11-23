'use client'

import Link from 'next/link'
import { useLocale, useTranslations } from 'next-intl'
import { useCurrency, CurrencyCode } from '@/lib/currency/CurrencyContext'

type SeasonCardProps = {
  titre: string
  saison: string
  prix: number
  devise?: string | null
  imageRecto: string
  imageVerso?: string | null
  ville?: string | null
}

const SAISON_KEYS: Record<string, string> = {
  'Printemps': 'saison_printemps',
  'Été': 'saison_ete',
  'Automne': 'saison_automne',
  'Hiver': 'saison_hiver',
}

export default function SeasonCard({
  titre,
  saison,
  prix,
  devise,
  imageRecto,
  imageVerso,
  ville,
}: SeasonCardProps) {
  const { format } = useCurrency()
  const locale = useLocale()
  const t = useTranslations('catalogue')

  const saisonKey = SAISON_KEYS[saison]
  const saisonLabel = saisonKey ? t(saisonKey) : saison

  return (
    <Link
      href={`/${locale}/catalogue`}
      className="bg-white/5 rounded-xl p-3 border border-white/10 hover:border-amber-500/40 transition-all group cursor-pointer block"
    >
      <div className="mb-3 group-hover:scale-[1.02] transition-transform flex items-center justify-center">
        <div className="card-flip aspect-[148/210] h-64 cursor-pointer">
          <div className="card-inner relative w-full h-full">
            {/* FRONT */}
            <div
              className="card-front absolute inset-0 rounded-lg overflow-hidden relative"
              style={{
                background:
                  'radial-gradient(ellipse at center, #1f0808 0%, #0d0303 70%, #050101 100%)',
                boxShadow:
                  'inset 0 0 40px rgba(0,0,0,0.8), inset 0 1px 0 rgba(212,175,55,0.1)',
              }}
            >
              <div
                className="absolute inset-0 pointer-events-none opacity-40"
                style={{
                  background:
                    'radial-gradient(ellipse at 50% 0%, rgba(212,175,55,0.12) 0%, transparent 60%)',
                }}
              />
              <div
                className="relative w-full h-full bg-no-repeat bg-center z-10"
                style={{
                  backgroundImage: `url('${imageRecto}')`,
                  backgroundSize: 'cover',
                }}
              />
            </div>

            {/* BACK */}
            {imageVerso && (
              <div
                className="card-back absolute inset-0 rounded-lg overflow-hidden relative"
                style={{
                  background:
                    'radial-gradient(ellipse at center, #1f0808 0%, #0d0303 70%, #050101 100%)',
                  boxShadow:
                    'inset 0 0 40px rgba(0,0,0,0.8), inset 0 1px 0 rgba(212,175,55,0.1)',
                }}
              >
                <div
                  className="absolute inset-0 pointer-events-none opacity-40"
                  style={{
                    background:
                      'radial-gradient(ellipse at 50% 0%, rgba(212,175,55,0.12) 0%, transparent 60%)',
                  }}
                />
                <div
                  className="relative w-full h-full bg-no-repeat bg-center z-10"
                  style={{
                    backgroundImage: `url('${imageVerso}')`,
                    backgroundSize: 'cover',
                  }}
                />
              </div>
            )}
          </div>
        </div>
      </div>
      <span className="text-[9px] uppercase tracking-widest text-amber-400 font-bold">
        {saisonLabel}
      </span>
      <h4 className="text-xs font-bold text-white">{titre}</h4>
      <p className="text-[11px] text-gray-400 mt-1">
        {format(prix, (devise as CurrencyCode) || 'EUR')}
        {ville ? ` • ${ville}` : ''}
      </p>
    </Link>
  )
}