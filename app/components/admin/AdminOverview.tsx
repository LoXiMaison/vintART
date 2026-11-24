'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Carnet, countdownEndOf, isCountdownExpired } from '@/lib/types'
import { Star, Clock, BookOpen, Sparkles, LayoutGrid, Package } from 'lucide-react'

export default function AdminOverview() {
  const [items, setItems] = useState<Carnet[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const supabase = createClient()
      const { data } = await supabase.from('carnets').select('*').order('created_at', { ascending: true })
      setItems((data || []) as Carnet[])
      setLoading(false)
    }
    load()
  }, [])

  if (loading) return <p className="text-gray-400 text-sm">Chargement...</p>

  const stars = items.filter((c) => c.is_star)
  const activeStars = stars.filter((c) => !isCountdownExpired(c))
  const saisons = items.filter((c) => c.categorie === 'saison' && !c.is_star)
  const specialites = items.filter((c) => c.categorie === 'specialite' && !c.is_star)
  const catalogueDirect = items.filter((c) => c.categorie === 'catalogue' && !c.is_star)
  const countdowns = stars.filter((c) => {
    const end = countdownEndOf(c)
    return !!end && !isCountdownExpired(c)
  })

  const stats = [
    { label: 'Cartes Stars actives', value: activeStars.length, icon: Star, cls: 'text-amber-300' },
    { label: 'Comptes à rebours en cours', value: countdowns.length, icon: Clock, cls: 'text-amber-300' },
    { label: 'Éditions Saisons', value: saisons.length, icon: LayoutGrid, cls: 'text-emerald-300' },
    { label: 'Éditions Spéciales', value: specialites.length, icon: Sparkles, cls: 'text-sky-300' },
    { label: 'Catalogue direct', value: catalogueDirect.length, icon: BookOpen, cls: 'text-gray-300' },
    { label: 'Total carnets', value: items.length, icon: Package, cls: 'text-white' },
  ]

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {stats.map((s) => {
          const Icon = s.icon
          return (
            <div key={s.label} className="bg-gray-900/80 p-4 rounded-xl border border-white/10 text-center">
              <Icon className={`w-5 h-5 mx-auto mb-2 ${s.cls}`} />
              <p className="font-cinzel text-2xl font-bold text-white">{s.value}</p>
              <p className="text-[9px] uppercase tracking-wider text-gray-500 mt-1">{s.label}</p>
            </div>
          )
        })}
      </div>

      <div className="bg-gray-900/80 p-4 rounded-xl border border-white/10">
        <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400 mb-3">
          Comptes à rebours en cours
        </h3>
        {countdowns.length === 0 ? (
          <p className="text-gray-500 text-sm">Aucun compte à rebours actif pour le moment.</p>
        ) : (
          <div className="space-y-2">
            {countdowns.map((c) => (
              <div key={c.id} className="flex items-center justify-between bg-black/40 rounded-lg px-3 py-2">
                <div className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-amber-400" />
                  <span className="text-xs text-white font-bold">{c.titre}</span>
                </div>
                <span className="text-[10px] font-mono text-amber-300">
                  fin le {new Date(countdownEndOf(c)!).toLocaleString('fr-FR')}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {stars.length > 0 && (
        <div className="bg-gray-900/80 p-4 rounded-xl border border-white/10">
          <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400 mb-3">
            Éditions Phares publiées ({activeStars.length}/{stars.length} actives)
          </h3>
          <div className="flex flex-wrap gap-2">
            {stars.map((c) => {
              const expired = isCountdownExpired(c)
              return (
                <span
                  key={c.id}
                  className={`px-2.5 py-1 rounded-full text-[10px] font-semibold border ${
                    expired
                      ? 'bg-red-500/10 text-red-300 border-red-500/30'
                      : 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                  }`}
                >
                  {expired ? '⏸ ' : '★ '}
                  {c.titre}
                </span>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
