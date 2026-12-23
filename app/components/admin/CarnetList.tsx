'use client'

import { Pencil, Trash2, Star, Clock } from 'lucide-react'
import { Carnet, sourceOf, countdownEndOf, isCountdownExpired } from '@/lib/types'

type CarnetListProps = {
  items: Carnet[]
  onEdit: (c: Carnet) => void
  onDelete: (c: Carnet) => void
  onToggleStar?: (c: Carnet) => void
}

const SOURCE_BADGE: Record<string, { label: string; cls: string }> = {
  saison: { label: 'Source: Saison', cls: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30' },
  specialite: { label: 'Source: Spéciale', cls: 'bg-sky-500/10 text-sky-300 border-sky-500/30' },
  catalogue: { label: 'Source: Catalogue direct', cls: 'bg-amber-500/10 text-amber-300 border-amber-500/30' },
}

function withVersion(url: string, version?: string | number | null) {
  if (!url || !version) return url
  const sep = url.includes('?') ? '&' : '?'
  return `${url}${sep}v=${encodeURIComponent(String(version))}`
}


export default function CarnetList({ items, onEdit, onDelete, onToggleStar }: CarnetListProps) {
  if (items.length === 0) {
    return (
      <p className="text-gray-500 text-sm text-center py-8">
        Aucun carnet dans cet espace pour l&apos;instant.
      </p>
    )
  }

  return (
    <div className="space-y-3">
      {items.map((c) => {
        const src = sourceOf(c)
        const badge = SOURCE_BADGE[src] || SOURCE_BADGE.catalogue
        const end = countdownEndOf(c)
        const expired = c.is_star && end ? isCountdownExpired(c) : false

        return (
          <div key={c.id} className="bg-gray-900/80 p-3 rounded-xl border border-white/10 flex flex-wrap justify-between gap-3">
            <div className="flex items-center gap-3 flex-grow min-w-0">
              <div
                className="w-11 aspect-[148/210] rounded-md bg-cover bg-center border border-white/10 shrink-0"
                style={{ backgroundImage: `url('${withVersion(c.image_recto, c.updated_at ?? c.created_at)}')` }}
              />
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-bold text-white text-sm truncate">{c.titre}</h3>
                  {c.is_star && <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400 shrink-0" />}
                  <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider border ${badge.cls}`}>
                    {badge.label}
                  </span>
                </div>
                <p className="text-[11px] text-gray-400 truncate">
                  {c.prix} {c.devise || 'EUR'} • {c.saison || '—'} • {c.specialite || '—'} • {c.ville || '—'} • Stock: {c.stock}
                </p>
                {c.is_star && end && (
                  <p className={`text-[10px] font-mono mt-0.5 flex items-center gap-1 ${expired ? 'text-red-400' : 'text-amber-300'}`}>
                    <Clock className="w-3 h-3" />
                    {expired ? 'Expirée le ' : 'Fin le '}
                    {new Date(end).toLocaleString('fr-FR')}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap justify-end">
              {onToggleStar && (
                <button
                  onClick={() => onToggleStar(c)}
                  className={`px-2.5 py-1.5 rounded text-[10px] font-semibold flex items-center gap-1 ${
                    c.is_star
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                      : 'bg-white/5 text-gray-400 border border-white/10 hover:text-white'
                  }`}
                  title={c.is_star ? 'Dépublier de la vitrine Star' : 'Publier en vitrine Star'}
                >
                  <Star className="w-3 h-3" /> {c.is_star ? 'Star' : 'Publier'}
                </button>
              )}
              <button
                onClick={() => onEdit(c)}
                className="px-2.5 py-1.5 rounded bg-amber-500/20 text-amber-300 text-[10px] font-semibold border border-amber-500/40 hover:bg-amber-500/30 flex items-center gap-1"
              >
                <Pencil className="w-3 h-3" /> Modifier
              </button>
              <button
                onClick={() => onDelete(c)}
                className="px-2.5 py-1.5 rounded bg-red-500/20 text-red-300 text-[10px] font-semibold border border-red-500/40 hover:bg-red-500/30 flex items-center gap-1"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          </div>
        )
      })}
    </div>
  )
}
