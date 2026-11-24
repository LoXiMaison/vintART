'use client'

import Link from 'next/link'
import { useLocale, useTranslations } from 'next-intl'
import { useCurrency, CurrencyCode } from '@/lib/currency/CurrencyContext'
import A5CardVisual from './A5CardVisual'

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
      className="bg-gradient-to-b from-gray-900/70 to-black rounded-xl p-3 gold-border hover:border-amber-500/50 hover:gold-glow transition-all group cursor-pointer block"
    >
      <div className="mb-3 flex items-center justify-center">
        <A5CardVisual
          recto={imageRecto}
          verso={imageVerso}
          frameClass="h-64"
          flipHint={t('retourner')}
        />
      </div>
      <span className="text-[9px] uppercase tracking-widest text-amber-400 font-bold">
        {saisonLabel}
      </span>
      <h4 className="text-xs font-bold text-white mt-0.5">{titre}</h4>
      <p className="text-[11px] text-gray-400 mt-1">
        {format(prix, (devise as CurrencyCode) || 'EUR')}
        {ville ? ` • ${ville}` : ''}
      </p>
    </Link>
  )
}
