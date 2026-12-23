'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { useLocale, useTranslations } from 'next-intl'
import { useCurrency, CurrencyCode } from '@/lib/currency/CurrencyContext'
import A5CardVisual from './A5CardVisual'
import {
  Carnet,
  Product,
  ProductCategory,
  CatalogItem,
  toCatalogItem,
  toCatalogItemFromProduct,
  isProductExpired,
} from '@/lib/types'

type Filter = 'tout' | ProductCategory

const FILTERS: { key: Filter; labelKey: string }[] = [
  { key: 'tout', labelKey: 'filter_all' },
  { key: 'totebag', labelKey: 'filter_totebags' },
  { key: 'carnet', labelKey: 'filter_carnets' },
  { key: 'other', labelKey: 'filter_autres' },
]

const CATEGORY_LABEL: Record<ProductCategory, string> = {
  carnet: 'category_carnet',
  totebag: 'category_totebag',
  other: 'category_other',
}

const CATEGORY_BADGE: Record<ProductCategory, string> = {
  carnet: 'bg-amber-500/10 text-amber-300 border-amber-500/30',
  totebag: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
  other: 'bg-sky-500/10 text-sky-300 border-sky-500/30',
}

function withVersion(url: string | null | undefined, version?: string | number | null) {
  if (!url || !version) return url || ''
  const sep = url.includes('?') ? '&' : '?'
  return `${url}${sep}v=${encodeURIComponent(String(version))}`
}

export default function UnifiedCatalogue({ compact = false }: { compact?: boolean }) {
  const { format } = useCurrency()
  const locale = useLocale()
  const t = useTranslations('catalogue')
  const [items, setItems] = useState<CatalogItem[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<Filter>('tout')

  useEffect(() => {
    async function load() {
      const supabase = createClient()

      const [carnetsRes, productsRes, settingsRes] = await Promise.all([
        supabase.from('carnets').select('*').eq('is_star', false).order('created_at', { ascending: true }),
        supabase.from('products').select('*').order('created_at', { ascending: true }),
        supabase.from('site_settings').select('section_visibility').maybeSingle(),
      ])

      const carnets = carnetsRes.data
      const products = productsRes.data
      const visibility = (settingsRes.data?.section_visibility as Record<string, boolean> | null) || {}
      const isVisible = (key: string) => visibility[key] !== false

      // Respecte la visibilité des sections configurée dans l'admin.
      const sourceVisible = (src: string) => {
        if (src === 'saison') return isVisible('saisons')
        if (src === 'specialite') return isVisible('specialites')
        if (src === 'totebag') return isVisible('totebags')
        if (src === 'other') return isVisible('autres')
        return true // catalogue direct toujours visible
      }

      const merged: CatalogItem[] = [
        ...((carnets || []) as Carnet[]).map(toCatalogItem),
        ...((products || []) as Product[])
          .filter((p) => !isProductExpired(p))
          .map(toCatalogItemFromProduct),
      ].filter((c) => sourceVisible(c.source))

      setItems(merged)
      setLoading(false)
    }
    load()
  }, [])

  const filtered = items.filter((c) => filter === 'tout' || c.category === filter)
  const visible = compact ? filtered.slice(0, 8) : filtered

  return (
    <div className="space-y-6">
      {/* FILTRES PAR CATÉGORIE */}
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => {
          const active = filter === f.key
          return (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-all ${
                active
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  : 'bg-white/5 text-gray-400 border border-white/10 hover:text-white'
              }`}
            >
              {t(f.labelKey)}
            </button>
          )
        })}
      </div>

      <p className="text-xs text-amber-300">
        {loading ? t('chargement') : t('resultats', { count: filtered.length })}
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {visible.map((c) => (
          <div
            key={c.id}
            className="rounded-2xl bg-gradient-to-b from-gray-900 to-black p-4 gold-border hover:border-amber-500/50 hover:gold-glow transition-all flex flex-col justify-between"
          >
            <div>
              <div className="mb-4 flex items-center justify-center">
                <A5CardVisual
  recto={withVersion(c.recto, c.updated_at ?? c.created_at)}
  verso={c.verso ? withVersion(c.verso, c.updated_at ?? c.created_at) : null}
  frameClass="h-64"
/>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className={`inline-block px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider border ${CATEGORY_BADGE[c.category]}`}
                >
                  {t(CATEGORY_LABEL[c.category])}
                </span>
                {c.subtitle && (
                  <span className="text-[9px] uppercase tracking-widest text-gray-500">
                    {c.subtitle}
                  </span>
                )}
              </div>
              <h3 className="font-cinzel text-lg font-bold text-white mt-1.5">{c.title}</h3>
              {c.description && (
                <p className="text-xs text-gray-400 mt-2 line-clamp-2">{c.description}</p>
              )}
            </div>
            <div className="mt-6 flex justify-between items-center pt-4 border-t border-white/5">
              <span className="text-sm font-bold text-white">
                {format(c.price, (c.devise as CurrencyCode) || 'EUR')}
              </span>
              <Link
                href={`/${locale}/commande/${c.id}`}
                className="px-4 py-2 rounded-lg bg-white/10 hover:bg-amber-500 hover:text-black text-xs font-semibold transition-all"
              >
                {t('commander')}
              </Link>
            </div>
          </div>
        ))}
      </div>

      {!loading && filtered.length === 0 && (
        <p className="text-center text-gray-500 text-sm py-12">{t('aucun')}</p>
      )}

      {compact && filtered.length > visible.length && (
        <div className="text-center pt-2">
          <Link
            href={`/${locale}/catalogue`}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-500 text-black text-xs font-bold uppercase tracking-wider hover:bg-amber-400 transition-all"
          >
            {t('voir_catalogue')}
          </Link>
        </div>
      )}
    </div>
  )
}
