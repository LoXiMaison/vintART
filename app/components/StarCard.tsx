'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { Clock, ShoppingBag } from 'lucide-react'
import Countdown from './Countdown'
import { useCurrency, CurrencyCode } from '@/lib/currency/CurrencyContext'

type StarCardProps = {
  titre: string
  prix: number
  imageRecto: string
  imageVerso: string | null
  expiresAt: string | null
  numero: string
  stock: number
  rectoLabel?: string | null
  versoLabel?: string | null
  versoDescription?: string | null
  devise?: string | null
}

export default function StarCard({
  titre,
  prix,
  imageRecto,
  imageVerso,
  expiresAt,
  numero,
  stock,
  rectoLabel,
  versoLabel,
  versoDescription,
  devise,
}: StarCardProps) {
  const t = useTranslations('star_card')
  const { format } = useCurrency()
  const [expired, setExpired] = useState(false)

  if (expired) {
    return (
      <div className="relative rounded-2xl bg-black/40 p-5 border border-dashed border-white/15 flex flex-col justify-center items-center min-h-[520px] text-center space-y-4">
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
    <div className="star-card relative rounded-2xl bg-gradient-to-b from-gray-900/80 to-black p-5 gold-border gold-glow flex flex-col justify-between min-h-[520px]">
      <div>
        <div className="flex justify-between items-center mb-4">
          <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30">
            N° {numero} / {stock}
          </span>
          <span className="text-xs font-mono text-gray-400 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-amber-400" /> {t('rarete')}
          </span>
        </div>

   <div className="card-flip w-full h-[500px] my-2 flex items-center justify-center group">
  <div
    className="card-inner relative h-full aspect-[148/210] rounded-xl overflow-hidden cursor-pointer"
    style={{ transformStyle: 'preserve-3d' }}
  >
    {/* FRONT */}
    <div className="card-front absolute inset-0 bg-black flex items-center justify-center overflow-hidden">
      <div
        className="w-full h-full bg-no-repeat bg-center"
        style={{
          backgroundImage: `url('${imageRecto}')`,
          backgroundSize: 'cover',
        }}
      />
      <div className="absolute bottom-0 left-0 right-0 bg-black/70 backdrop-blur-md p-2 border-t border-amber-500/20 text-left">
        <p className="text-[10px] text-amber-400 uppercase font-bold">
          {rectoLabel || t('recto_label')}
        </p>
        <p className="text-xs text-white font-cinzel font-bold">{titre}</p>
      </div>
    </div>

    {/* BACK */}
    <div className="card-back absolute inset-0 bg-black flex items-center justify-center overflow-hidden">
      <div
        className="w-full h-full bg-no-repeat bg-center"
        style={{
          backgroundImage: `url('${imageVerso || imageRecto}')`,
          backgroundSize: 'cover',
        }}
      />
      <div className="absolute bottom-0 left-0 right-0 bg-black/70 backdrop-blur-md p-2 border-t border-amber-500/20 text-left">
        <p className="text-[10px] text-amber-400 uppercase font-bold">
          {versoLabel || t('verso_label')}
        </p>
        <p className="text-xs text-white">
          {versoDescription || t('verso_desc_default')}
        </p>
      </div>
    </div>
  </div>
</div>
        <p className="text-[10px] text-center text-gray-400 mb-4 italic">
          {t('survolez')}
        </p>
      </div>

      <div className="space-y-4">
        <Countdown expiresAt={expiresAt} onExpire={() => setExpired(true)} />
        <button className="w-full py-3 rounded-xl font-semibold text-xs tracking-wider uppercase bg-gold-btn text-black shadow-lg hover:brightness-110 transition-all flex items-center justify-center gap-2">
          <ShoppingBag className="w-4 h-4" /> {t('acquerir')} — {format(prix, (devise as CurrencyCode) || 'EUR')}
        </button>
      </div>
    </div>
  )
}