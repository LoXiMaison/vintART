'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useLocale, useTranslations } from 'next-intl'
import { Clock, ShoppingBag } from 'lucide-react'
import Countdown from './Countdown'
import A5CardVisual from './A5CardVisual'
import { useCurrency, CurrencyCode } from '@/lib/currency/CurrencyContext'

type StarProductCardProps = {
  id: string
  title: string
  subtitle?: string | null
  price: number
  devise?: string | null
  imageRecto: string
  imageVerso?: string | null
  hasCountdown?: boolean
  countdownEndAt?: string | null
}

/**
 * Carte "Star" pour les Tote Bags (Éditions Éphémères).
 * Même logique premium que les cartes Stars des carnets :
 * flip 3D + horloge compte à rebours activable depuis l'admin,
 * disparition automatique à expiration.
 */
export default function StarProductCard({
  id,
  title,
  subtitle,
  price,
  devise,
  imageRecto,
  imageVerso,
  hasCountdown,
  countdownEndAt,
}: StarProductCardProps) {
  const t = useTranslations('star_card')
  const { format } = useCurrency()
  const locale = useLocale()
  const [expired, setExpired] = useState(false)

  const countdownEnd = hasCountdown ? countdownEndAt : null

  if (expired) {
    return (
      <div className="relative rounded-2xl bg-black/40 p-5 border border-dashed border-white/15 flex flex-col justify-center items-center min-h-[440px] text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
          <span className="text-amber-500/40 text-2xl">✨</span>
        </div>
        <div>
          <span className="text-[10px] uppercase tracking-widest text-amber-500">
            {t('vacante_label')}
          </span>
          <h3 className="font-cinzel text-xl text-gray-400 font-bold mt-1">
            {t('vacante_titre')}
          </h3>
          <p className="text-xs text-gray-500 max-w-xs mt-2">
            {t('vacante_desc')}
          </p>
        </div>
        <span className="px-4 py-2 rounded-full text-[10px] uppercase tracking-wider bg-white/5 text-gray-400 border border-white/10">
          {t('vacante_badge')}
        </span>
      </div>
    )
  }

  return (
    <div className="relative rounded-2xl bg-gradient-to-b from-gray-900/80 to-black p-5 gold-border gold-glow flex flex-col justify-between min-h-[440px]">
      <div>
        <div className="flex justify-between items-center mb-4">
          <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30">
            Édition Limitée
          </span>
          <span className="text-xs font-mono text-gray-400 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-amber-400" /> {t('rarete')}
          </span>
        </div>

        <div className="flex items-center justify-center py-2">
          <A5CardVisual
            recto={imageRecto}
            verso={imageVerso}
            rectoTitle={title}
            versoDescription={subtitle || undefined}
            frameClass="w-full max-w-[290px]"
            className="w-full"
            showCaption
          />
        </div>

        <p className="text-[10px] text-center text-gray-400 mt-3 mb-4 italic">
          {t('survolez')}
        </p>
      </div>

      <div className="space-y-3">
        {countdownEnd && (
          <Countdown expiresAt={countdownEnd} onExpire={() => setExpired(true)} />
        )}
        <Link
          href={`/${locale}/commande/${id}`}
          className="w-full py-3 rounded-xl font-semibold text-xs tracking-wider uppercase bg-gold-btn text-black shadow-lg hover:brightness-110 transition-all flex items-center justify-center gap-2"
        >
          <ShoppingBag className="w-4 h-4" /> {t('acquerir')} — {format(price, (devise as CurrencyCode) || 'EUR')}
        </Link>
      </div>
    </div>
  )
}
