'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useTranslations } from 'next-intl'
import { Quote, X, User } from 'lucide-react'
import { Testimonial } from '@/lib/types'

export default function TestimonialsSection() {
  const t = useTranslations('accueil')
  const [all, setAll] = useState<Testimonial[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)

  useEffect(() => {
    async function load() {
      const supabase = createClient()
      const { data } = await supabase
        .from('testimonials')
        .select('*')
        .order('created_at', { ascending: false })
      setAll((data || []) as Testimonial[])
      setLoading(false)
    }
    load()
  }, [])

  const featured = all.filter((x) => x.is_featured).slice(0, 5)

  if (!loading && all.length === 0) return null

  return (
    <section className="space-y-8">
      <div className="text-center space-y-2">
        <span className="text-xs uppercase tracking-[0.3em] text-amber-400 font-semibold">
          {t('testimonials_surtitre')}
        </span>
        <h2 className="font-cinzel text-2xl sm:text-4xl font-bold tracking-wide text-white">
          {t('testimonials_title')}
        </h2>
      </div>

      {loading ? (
        <p className="text-center text-gray-500 text-sm py-8">{t('testimonials_loading')}</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {featured.map((x) => (
            <div
              key={x.id}
              className="bg-gradient-to-b from-gray-900/80 to-black p-6 rounded-2xl gold-border hover:border-amber-500/50 transition-all flex flex-col"
            >
              <Quote className="w-6 h-6 text-amber-500/50 mb-4" />
              <p className="text-sm text-gray-300 leading-relaxed flex-grow italic">
                « {x.content} »
              </p>
              <div className="flex items-center gap-3 mt-6 pt-4 border-t border-white/5">
                {x.avatar_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={x.avatar_url}
                    alt={x.author_name}
                    className="w-11 h-11 rounded-full object-cover border border-amber-500/40"
                  />
                ) : (
                  <div className="w-11 h-11 rounded-full bg-amber-500/15 border border-amber-500/40 flex items-center justify-center">
                    <User className="w-5 h-5 text-amber-400" />
                  </div>
                )}
                <span className="font-cinzel text-sm font-bold text-white">{x.author_name}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="text-center">
        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white/5 border border-amber-500/40 text-amber-300 hover:bg-amber-500/10 text-xs font-bold uppercase tracking-wider transition-all"
        >
          {t('testimonials_view_all')}
        </button>
      </div>
      {/* MODALE — liste complète des témoignages publiés */}
      {modalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => setModalOpen(false)}
            aria-hidden="true"
          />
          <div className="relative bg-[#111318] border border-amber-500/30 rounded-2xl w-full max-w-3xl max-h-[80vh] flex flex-col shadow-2xl">
            <div className="flex justify-between items-center p-5 border-b border-white/10">
              <h3 className="font-cinzel text-lg font-bold text-white">
                {t('testimonials_modal_title')}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="w-9 h-9 rounded-full bg-white/5 border border-white/10 text-gray-400 hover:text-white flex items-center justify-center"
                aria-label="Fermer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="overflow-y-auto p-5 space-y-4">
              {all.length === 0 && (
                <p className="text-center text-gray-500 text-sm py-8">
                  {t('testimonials_empty')}
                </p>
              )}
              {all.map((x) => (
                <div
                  key={x.id}
                  className="bg-black/40 border border-white/10 rounded-xl p-4 space-y-2"
                >
                  <div className="flex items-center gap-3">
                    {x.avatar_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={x.avatar_url}
                        alt={x.author_name}
                        className="w-9 h-9 rounded-full object-cover border border-amber-500/40"
                      />
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-amber-500/15 border border-amber-500/40 flex items-center justify-center">
                        <User className="w-4 h-4 text-amber-400" />
                      </div>
                    )}
                    <span className="font-cinzel text-sm font-bold text-white">
                      {x.author_name}
                    </span>
                    {x.is_featured && (
                      <span className="ml-auto px-2 py-0.5 rounded text-[9px] font-bold uppercase bg-amber-500/20 text-amber-300 border border-amber-500/40">
                        {t('testimonials_featured_badge')}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-300 leading-relaxed italic">« {x.content} »</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
