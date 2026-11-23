'use client'

import { useState, useEffect } from 'react'
import { Clock, Star, ShoppingBag } from 'lucide-react'
import { useCurrency, CurrencyCode } from '@/lib/currency/CurrencyContext'

type LivePreviewProps = {
  titre: string
  prix: number
  devise?: CurrencyCode
  imageRecto: string | null
  imageVerso: string | null
  isStar: boolean
  expiresAt: string | null
  numeroEdition?: string | null
  stock?: number
  rectoLabel?: string | null
  versoLabel?: string | null
  versoDescription?: string | null
  saison?: string | null
  ville?: string | null
  categorie?: string | null
  specialite?: string | null
  enAvantSaison?: boolean
  enAvantSpecialite?: boolean
}

function calculateRemaining(expiresAt: string | null) {
  if (!expiresAt) return { d: 0, h: 0, m: 0, s: 0, expired: true }
  const diff = new Date(expiresAt).getTime() - Date.now()
  if (diff <= 0) return { d: 0, h: 0, m: 0, s: 0, expired: true }
  return {
    d: Math.floor(diff / (1000 * 60 * 60 * 24)),
    h: Math.floor((diff / (1000 * 60 * 60)) % 24),
    m: Math.floor((diff / (1000 * 60)) % 60),
    s: Math.floor((diff / 1000) % 60),
    expired: false,
  }
}

export default function LivePreview({
  titre,
  prix,
  devise = 'EUR',
  imageRecto,
  imageVerso,
  isStar,
  expiresAt,
  numeroEdition,
  stock = 100,
  rectoLabel,
  versoLabel,
  versoDescription,
  saison,
  ville,
  categorie,
  specialite,
  enAvantSaison,
  enAvantSpecialite,
}: LivePreviewProps) {
  const { format } = useCurrency()
  const [time, setTime] = useState({ d: 0, h: 0, m: 0, s: 0, expired: true })
  const [mounted, setMounted] = useState(false)
  const [flipped, setFlipped] = useState(false)

  useEffect(() => {
    setMounted(true)
    if (isStar) {
      setTime(calculateRemaining(expiresAt))
      const timer = setInterval(() => setTime(calculateRemaining(expiresAt)), 1000)
      return () => clearInterval(timer)
    }
  }, [expiresAt, isStar])

  const pad = (n: number) => String(n).padStart(2, '0')

  // ============================
  // MODE SAISON (non-star)
  // ============================
  if (!isStar) {
    const isSaisonAvant = enAvantSaison === true && categorie === 'saison'
    const isSpecialiteAvant = enAvantSpecialite === true && categorie === 'specialite'
    const modeLabel = isSaisonAvant
      ? 'Carte Saison'
      : isSpecialiteAvant
        ? 'Carte Spécialité'
        : 'Carte Catalogue'
    const badgeLabel = isSaisonAvant
      ? saison || 'Saison'
      : isSpecialiteAvant
        ? specialite || 'Spécialité'
        : categorie === 'saison'
          ? saison || 'Saison'
          : specialite || 'Collection'
    const destinationText = isSaisonAvant
      ? "Ce carnet sera mis en avant dans la grille « 4 Saisons » de l'accueil."
      : isSpecialiteAvant
        ? "Ce carnet sera mis en avant dans la grille « 4 Spécialités » de l'accueil."
        : "Ce carnet apparaîtra dans le Catalogue, pas sur l'accueil."

    return (
      <div className="sticky top-4 space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-[10px] uppercase tracking-widest text-amber-400 font-bold">
            Aperçu — {modeLabel}
          </h4>
          <span className="text-[9px] text-gray-500 italic">
            ({isSaisonAvant || isSpecialiteAvant ? "affichée sur l'accueil" : 'affichée au catalogue'})
          </span>
        </div>

        <div className="bg-white/5 rounded-xl p-3 border border-white/10">
<div className="mb-3 flex items-center justify-center">
  <div
    className="aspect-[148/210] h-64 rounded-lg overflow-hidden relative"
    style={{
      background:
        'radial-gradient(ellipse at center, #1f0808 0%, #0d0303 70%, #050101 100%)',
      boxShadow: 'inset 0 0 40px rgba(0,0,0,0.8), inset 0 1px 0 rgba(212,175,55,0.1)',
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
        backgroundImage: imageRecto ? `url('${imageRecto}')` : 'none',
        backgroundSize: 'cover',
      }}
    />
  </div>
</div>
          <span className="text-[9px] uppercase tracking-widest text-amber-400 font-bold">
            {badgeLabel}
          </span>
          <h4 className="text-xs font-bold text-white">
            {titre || 'Titre du carnet'}
          </h4>
          <p className="text-[11px] text-gray-400 mt-1">
            {format(prix, devise)}
            {ville ? ` • ${ville}` : ''}
          </p>
        </div>

        <p className="text-[10px] text-gray-500 italic text-center">
          {destinationText}
        </p>
      </div>
    )
  }

  // ============================
  // MODE STAR (accueil)
  // ============================
   return (
    <div className="sticky top-4 space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-[10px] uppercase tracking-widest text-amber-400 font-bold flex items-center gap-1.5">
          <Star className="w-3 h-3" /> Aperçu — StarCard
        </h4>
        <span className="text-[9px] text-gray-500 italic">
          (affichée sur l&apos;accueil)
        </span>
      </div>

      <div className="relative rounded-2xl bg-gradient-to-b from-gray-900/80 to-black p-5 gold-border gold-glow flex flex-col justify-between min-h-[520px]">
        <div>
          <div className="flex justify-between items-center mb-4">
            <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30">
              N° {numeroEdition || '000'} / {stock}
            </span>
            <span className="text-xs font-mono text-gray-400 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-amber-400" /> Rareté
            </span>
          </div>

     <div
  className="card-flip w-full h-[500px] my-2 flex items-center justify-center"
  onMouseEnter={() => setFlipped(true)}
  onMouseLeave={() => setFlipped(false)}
>
  <div
    className="card-inner relative h-full aspect-[148/210] rounded-xl overflow-hidden cursor-pointer"
    style={{
      transformStyle: 'preserve-3d',
      transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
    }}
  >
    {/* FRONT */}
    <div className="card-front absolute inset-0 bg-black flex items-end p-4 overflow-hidden">
      <div
        className="absolute inset-0 bg-no-repeat bg-center"
        style={{
          backgroundImage: imageRecto ? `url('${imageRecto}')` : 'none',
          backgroundSize: 'cover',
        }}
      />
      {!imageRecto && (
        <div className="absolute inset-0 flex items-center justify-center text-gray-600 text-[10px]">
          Image Recto à uploader
        </div>
      )}
      <div className="relative w-full bg-black/60 backdrop-blur-md p-2 rounded-lg border border-white/10 text-left">
        <p className="text-[10px] text-amber-400 uppercase font-bold">
          {rectoLabel || 'Recto • Couverture'}
        </p>
        <p className="text-xs text-white font-cinzel font-bold">
          {titre || 'Titre du carnet'}
        </p>
      </div>
    </div>

    {/* BACK */}
    <div className="card-back absolute inset-0 bg-black flex items-end p-4 overflow-hidden">
      <div
        className="absolute inset-0 bg-no-repeat bg-center"
        style={{
          backgroundImage: imageVerso
            ? `url('${imageVerso}')`
            : imageRecto
            ? `url('${imageRecto}')`
            : 'none',
          backgroundSize: 'cover',
        }}
      />
      <div className="relative w-full bg-black/60 backdrop-blur-md p-2 rounded-lg border border-white/10 text-left">
        <p className="text-[10px] text-amber-400 uppercase font-bold">
          {versoLabel || 'Verso • Pages'}
        </p>
        <p className="text-xs text-white">
          {versoDescription || 'Cartographie & Prompts'}
        </p>
      </div>
    </div>
  </div>
</div>
          <p className="text-[10px] text-center text-gray-400 mb-4 italic">
            Survolez pour voir le recto / verso
          </p>
        </div>

        <div className="space-y-4">
          <div className="bg-black/60 rounded-xl p-3 border border-white/5 text-center">
            <p className="text-[10px] uppercase tracking-widest text-gray-400 mb-1">
              Disparition dans
            </p>
            <div className="grid grid-cols-4 gap-1 text-center font-mono">
              <div className="bg-white/5 rounded p-1">
                <span className="block text-base font-bold text-amber-300">
                  {mounted ? pad(time.d) : '--'}
                </span>
                <span className="text-[8px] text-gray-400 uppercase">J</span>
              </div>
              <div className="bg-white/5 rounded p-1">
                <span className="block text-base font-bold text-amber-300">
                  {mounted ? pad(time.h) : '--'}
                </span>
                <span className="text-[8px] text-gray-400 uppercase">H</span>
              </div>
              <div className="bg-white/5 rounded p-1">
                <span className="block text-base font-bold text-amber-300">
                  {mounted ? pad(time.m) : '--'}
                </span>
                <span className="text-[8px] text-gray-400 uppercase">M</span>
              </div>
              <div className="bg-white/5 rounded p-1">
                <span className="block text-base font-bold text-amber-300">
                  {mounted ? pad(time.s) : '--'}
                </span>
                <span className="text-[8px] text-gray-400 uppercase">S</span>
              </div>
            </div>
          </div>

          <button
            disabled
            className="w-full py-3 rounded-xl font-semibold text-xs tracking-wider uppercase bg-gold-btn text-black shadow-lg opacity-70 flex items-center justify-center gap-2 cursor-not-allowed"
          >
            <ShoppingBag className="w-4 h-4" /> Acquérir — {format(prix, devise)}
          </button>
        </div>
      </div>
    </div>
  )
}
