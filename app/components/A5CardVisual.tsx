'use client'

import { useState } from 'react'
import { RotateCw } from 'lucide-react'

type A5CardVisualProps = {
  /** URL image Recto (couverture). */
  recto: string | null
  /** URL image Verso (optionnelle). */
  verso?: string | null
  rectoLabel?: string | null
  versoLabel?: string | null
  rectoTitle?: string | null
  versoDescription?: string | null
  /** Classes de dimensionnement du cadre A5 (ratio imposé automatiquement).
   *  Exemples : "w-full max-w-[300px]" (Stars) ou "h-64" (cartes compactes). */
  frameClass?: string
  /** Masque/affiche les légendes bas de carte (recto/verso). */
  showCaption?: boolean
  /** Libellé du bouton tactile de retournement. */
  flipHint?: string
  className?: string
}

/**
 * Conteneur visuel commun au format A5 (148:210) avec flip 3D Recto/Verso,
 * ombre "carnet posé" et retournement tactile accessible.
 */
export default function A5CardVisual({
  recto,
  verso,
  rectoLabel,
  versoLabel,
  rectoTitle,
  versoDescription,
  frameClass = 'h-64',
  showCaption = false,
  flipHint,
  className = '',
}: A5CardVisualProps) {
  const [flipped, setFlipped] = useState(false)
  const hasVerso = !!verso && verso !== recto

  const toggle = () => {
    if (hasVerso) setFlipped((v) => !v)
  }

  return (
    <div className={`flex flex-col items-center gap-2 ${className}`}>
      <div
        className={`card-flip ${flipped ? 'card-flipped' : ''} relative aspect-[148/210] ${frameClass}`}
        onClick={toggle}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            toggle()
          }
        }}
        role="button"
        tabIndex={0}
        aria-label={flipHint || 'Retourner la carte (recto / verso)'}
        aria-pressed={flipped}
      >
        <div className="card-inner relative w-full h-full">
          {/* FRONT (Recto) */}
          <div className="card-front a5-book absolute inset-0 rounded-xl overflow-hidden">
            <div className="absolute inset-0 pointer-events-none opacity-40 z-0"
              style={{
                background:
                  'radial-gradient(ellipse at 50% 0%, rgba(212,175,55,0.14) 0%, transparent 60%)',
              }}
            />
            <div
              className="absolute inset-0 bg-no-repeat bg-center z-[1]"
              style={{
                backgroundImage: recto ? `url('${recto}')` : 'none',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }}
            />
            {!recto && (
              <div className="absolute inset-0 flex items-center justify-center text-gray-600 text-[10px] z-[2]">
                Image Recto
              </div>
            )}
            {showCaption && (
              <div className="absolute bottom-0 left-0 right-0 bg-black/70 backdrop-blur-md p-2 border-t border-amber-500/20 text-left z-[3]">
                <p className="text-[10px] text-amber-400 uppercase font-bold">
                  {rectoLabel || 'Recto'}
                </p>
                {rectoTitle && (
                  <p className="text-xs text-white font-cinzel font-bold">{rectoTitle}</p>
                )}
              </div>
            )}
          </div>

          {/* BACK (Verso) */}
          <div className="card-back a5-book absolute inset-0 rounded-xl overflow-hidden">
            <div className="absolute inset-0 pointer-events-none opacity-40 z-0"
              style={{
                background:
                  'radial-gradient(ellipse at 50% 0%, rgba(212,175,55,0.14) 0%, transparent 60%)',
              }}
            />
            <div
              className="absolute inset-0 bg-no-repeat bg-center z-[1]"
              style={{
                backgroundImage: (hasVerso ? verso : recto) ? `url('${hasVerso ? verso : recto}')` : 'none',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }}
            />
            {showCaption && (
              <div className="absolute bottom-0 left-0 right-0 bg-black/70 backdrop-blur-md p-2 border-t border-amber-500/20 text-left z-[3]">
                <p className="text-[10px] text-amber-400 uppercase font-bold">
                  {versoLabel || 'Verso'}
                </p>
                {versoDescription && (
                  <p className="text-xs text-white">{versoDescription}</p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {hasVerso && (
        <button
          type="button"
          onClick={toggle}
          className="flip-hint-btn inline-flex items-center gap-1.5 rounded-full bg-white/5 border border-amber-500/25 text-amber-300/90 hover:bg-amber-500/15 hover:text-amber-200 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider"
        >
          <RotateCw className={`w-3 h-3 ${flipped ? 'rotate-180' : ''} transition-transform`} />
          {flipHint || 'Retourner'}
        </button>
      )}
    </div>
  )
}
