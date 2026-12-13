'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useTranslations } from 'next-intl'
import { Building2 } from 'lucide-react'
import { Partner } from '@/lib/types'

export default function PartnersSection() {
  const t = useTranslations('accueil')
  const [partners, setPartners] = useState<Partner[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const supabase = createClient()
      const { data } = await supabase
        .from('partners')
        .select('*')
        .order('display_order', { ascending: true })
      setPartners((data || []) as Partner[])
      setLoading(false)
    }
    load()
  }, [])

  if (!loading && partners.length === 0) return null

  return (
    <section className="space-y-8">
      <div className="text-center space-y-2">
        <span className="text-xs uppercase tracking-[0.3em] text-amber-400 font-semibold">
          {t('partners_surtitre')}
        </span>
        <h2 className="font-cinzel text-2xl sm:text-4xl font-bold tracking-wide text-white">
          {t('partners_title')}
        </h2>
        <p className="text-xs text-gray-400 max-w-xl mx-auto">{t('partners_subtitle')}</p>
      </div>

      {loading ? (
        <p className="text-center text-gray-500 text-sm py-8">{t('testimonials_loading')}</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
          {partners.map((p) => (
            <div
              key={p.id}
              className="bg-gradient-to-b from-gray-900/60 to-black p-6 rounded-2xl border border-white/10 hover:border-amber-500/40 transition-all flex flex-col items-center text-center gap-3"
            >
              <div className="w-20 h-20 rounded-full border border-amber-500/40 bg-amber-950/20 gold-glow flex items-center justify-center overflow-hidden">
                {p.logo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={p.logo_url}
                    alt={p.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Building2 className="w-8 h-8 text-amber-400" />
                )}
              </div>
              <h3 className="font-cinzel text-sm font-bold text-white">{p.name}</h3>
              {p.role && (
                <p className="text-[10px] uppercase tracking-widest text-gray-500">{p.role}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
