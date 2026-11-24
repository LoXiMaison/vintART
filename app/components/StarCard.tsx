'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useLocale, useTranslations } from 'next-intl'
import { Clock, ShoppingBag } from 'lucide-react'
import Countdown from './Countdown'
import A5CardVisual from './A5CardVisual'
import { useCurrency, CurrencyCode } from '@/lib/currency/CurrencyContext'
import { countdownEndOf } from '@/lib/types'

type StarCardProps = {
  id: string
  titre: string
  prix: number
  imageRecto: string
  imageVerso: string | null
  expiresAt: string | null
  hasCountdown?: boolean
  countdownEndDate?: string | null
  numero: string
  stock: number
  rectoLabel?: string | null
  versoLabel?: string | null
  versoDescription?: string | null
  devise?: string | null
}

export default function StarCard({
  id,
  titre,
  prix,
  imageRecto,
  imageVerso,
  expiresAt,
  hasCountdown,
  countdownEndDate,
  numero,
  stock,
  rectoLabel,
  versoLabel,
  versoDescription,
  devise,
}: StarCardProps) {
  const t = useTranslations('star_card')
  const { format } = useCurrency()
  const locale = useLocale()
  const [expired, setExpired] = useState(false)

  const countdownEnd = countdownEndOf({ has_countdown: hasCountdown, countdown_end_date: countdownEndDate, expires_at: expiresAt })

  // Carte masquée dès l'expiration du compte à rebours (état côté client).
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
    <div className="star-card relative rounded-2xl bg-gradient-to-b from-gray-900/80 to-black p-5 gold-border gold-glow flex flex-col justify-between min-h-[440px]">
      <div>
        <div className="flex justify-between items-center mb-4">
          <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30">
            N° {numero} / {stock}
          </span>
          <span className="text-xs font-mono text-gray-400 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-amber-400" /> {t('rarete')}
          </span>
        </div>

        {/* VISUEL A5 — flip 3D recto/verso, ombre "carnet posé" */}
        <div className="flex items-center justify-center py-2">
          <A5CardVisual
            recto={imageRecto}
            verso={imageVerso}
            rectoLabel={rectoLabel}
            versoLabel={versoLabel}
            rectoTitle={titre}
            versoDescription={versoDescription}
            frameClass="w-full max-w-[290px]"
            className="w-full"
            showCaption
            flipHint={t('retourner')}
          />
        </div>

        <p className="text-[10px] text-center text-gray-400 mt-3 mb-4 italic">
          {t('survolez')}
        </p>
      </div>

      <div className="space-y-3">
        {/* Horloge affichée uniquement si activée depuis l'admin */}
        {countdownEnd && <Countdown expiresAt={countdownEnd} onExpire={() => setExpired(true)} />}
        <Link
          href={`/${locale}/commande/${id}`}
          className="w-full py-3 rounded-xl font-semibold text-xs tracking-wider uppercase bg-gold-btn text-black shadow-lg hover:brightness-110 transition-all flex items-center justify-center gap-2"
        >
          <ShoppingBag className="w-4 h-4" /> {t('acquerir')} — {format(prix, (devise as CurrencyCode) || 'EUR')}
        </Link>
      </div>
    </div>
  )
}
