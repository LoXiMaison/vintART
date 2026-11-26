'use client'

import { Hourglass } from 'lucide-react'
import A5CardVisual from '@/components/A5CardVisual'
import { CurrencyCode } from '@/lib/currency/CurrencyContext'

type A5PreviewProps = {
  titre: string
  prix: number
  devise?: CurrencyCode
  imageRecto: string | null
  imageVerso: string | null
  rectoLabel?: string | null
  versoLabel?: string | null
  versoDescription?: string | null
  hasCountdown?: boolean
  countdownEndDate?: string | null
  ville?: string | null
  saison?: string | null
  specialite?: string | null
}

/**
 * Prévisualisation en direct au format A5 (Recto + Verso) pour l'admin.
 * Affiche le rendu final immédiat dès l'upload des images.
 */
export default function A5Preview({
  titre,
  prix,
  devise = 'EUR',
  imageRecto,
  imageVerso,
  rectoLabel,
  versoLabel,
  versoDescription,
  hasCountdown,
  countdownEndDate,
  ville,
  saison,
  specialite,
}: A5PreviewProps) {
  const badge = specialite || saison || ville || 'Collection'

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-[10px] uppercase tracking-widest text-amber-400 font-bold">
          Aperçu A5 — Recto / Verso
        </h4>
        <span className="text-[9px] text-gray-500 italic">mise à jour en direct</span>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <A5CardVisual
          recto={imageRecto}
          rectoLabel={rectoLabel}
          rectoTitle={titre}
          frameClass="w-full"
          showCaption
          className="w-full"
        />
        <A5CardVisual
          recto={imageVerso || imageRecto}
          versoLabel={versoLabel}
          rectoTitle={titre}
          versoDescription={versoDescription}
          frameClass="w-full"
          showCaption
          className="w-full"
        />
      </div>

      <div className="bg-black/40 border border-white/10 rounded-lg p-2.5 text-[10px] text-gray-300 space-y-1">
        <p>
          <span className="text-amber-400 font-bold uppercase text-[9px]">{badge}</span>
          {' — '}
          <span className="font-cinzel text-white font-bold">{titre || 'Titre du carnet'}</span>
        </p>
        <p>
          {prix} {devise}
        </p>
      </div>

      {hasCountdown && (
        <div className="flex items-center gap-2 text-[10px] text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-lg p-2.5">
          <Hourglass className="w-3.5 h-3.5 shrink-0" />
          <span>
            Compte à rebours activé
            {countdownEndDate
              ? ` — fin le ${new Date(countdownEndDate).toLocaleString('fr-FR')}`
              : ''}
            . À échéance, le visuel disparaîtra automatiquement du site.
          </span>
        </div>
      )}
    </div>
  )
}

