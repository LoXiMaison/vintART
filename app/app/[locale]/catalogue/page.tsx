'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import { useLocale, useTranslations } from 'next-intl'
import { useCurrency, CurrencyCode } from '@/lib/currency/CurrencyContext'

type Carnet = {
  id: string
  titre: string
  description: string | null
  prix: number
  devise: string | null
  image_recto: string
  image_verso: string | null
  saison: string | null
  specialite: string | null
  categorie: string | null
  ville: string | null
  reliure: string | null
  is_star: boolean
}

const SAISON_KEYS: Record<string, string> = {
  'Printemps': 'saison_printemps',
  'Été': 'saison_ete',
  'Automne': 'saison_automne',
  'Hiver': 'saison_hiver',
}

function FilterGroup({
  label,
  options,
  value,
  onChange,
  formatLabel,
}: {
  label: string
  options: string[]
  value: string
  onChange: (v: string) => void
  formatLabel?: (v: string) => string
}) {
  const t = useTranslations('catalogue')
  return (
    <div>
      <p className="text-[10px] uppercase tracking-widest text-gray-500 mb-2">{label}</p>
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => onChange('Toutes')}
          className={`px-4 py-1.5 rounded-full text-xs transition-all ${
            value === 'Toutes'
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
              : 'bg-white/5 text-gray-400 border border-white/10 hover:text-white'
          }`}
        >
          {t('toutes')}
        </button>
        {options.map((o) => (
          <button
            key={o}
            onClick={() => onChange(o)}
            className={`px-4 py-1.5 rounded-full text-xs transition-all ${
              value === o
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                : 'bg-white/5 text-gray-400 border border-white/10 hover:text-white'
            }`}
          >
            {formatLabel ? formatLabel(o) : o}
          </button>
        ))}
      </div>
    </div>
  )
}

export default function CataloguePage() {
  const { format } = useCurrency()
  const locale = useLocale()
  const t = useTranslations('catalogue')
  const [carnets, setCarnets] = useState<Carnet[]>([])
  const [loading, setLoading] = useState(true)
  const [saison, setSaison] = useState('Toutes')
  const [specialite, setSpecialite] = useState('Toutes')
  const [ville, setVille] = useState('Toutes')

  useEffect(() => {
    async function load() {
      const supabase = createClient()
      const { data } = await supabase
        .from('carnets')
        .select('*')
        .eq('is_star', false)
        .order('created_at', { ascending: true })
      setCarnets((data || []) as Carnet[])
      setLoading(false)
    }
    load()
  }, [])

  const saisons = [...new Set(carnets.map((c) => c.saison).filter(Boolean))] as string[]
  const specialites = [...new Set(carnets.map((c) => c.specialite).filter(Boolean))] as string[]
  const villes = [...new Set(carnets.map((c) => c.ville).filter(Boolean))] as string[]

  const seasonLabel = (s: string) => (SAISON_KEYS[s] ? t(SAISON_KEYS[s]) : s)

  const filtered = carnets.filter((c) => {
    const matchSaison = saison === 'Toutes' || c.saison === saison
    const matchSpecialite = specialite === 'Toutes' || c.specialite === specialite
    const matchVille = ville === 'Toutes' || c.ville === ville
    return matchSaison && matchSpecialite && matchVille
  })

  return (
    <div className="max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-6 border-b border-white/10">
        <div>
          <h2 className="font-cinzel text-3xl font-bold text-white">{t('title')}</h2>
          <p className="text-xs text-gray-400 mt-1">{t('subtitle')}</p>
        </div>
      </div>

      <div className="space-y-3">
        <FilterGroup
          label={t('filtre_saison')}
          options={saisons}
          value={saison}
          onChange={setSaison}
          formatLabel={seasonLabel}
        />
        <FilterGroup
          label={t('filtre_specialite')}
          options={specialites}
          value={specialite}
          onChange={setSpecialite}
        />
        <FilterGroup
          label={t('filtre_ville')}
          options={villes}
          value={ville}
          onChange={setVille}
        />
      </div>

      <p className="text-xs text-amber-300">
        {loading ? t('chargement') : t('resultats', { count: filtered.length })}
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((c) => (
          <div
            key={c.id}
            className="rounded-2xl bg-gradient-to-b from-gray-900 to-black p-4 border border-white/10 hover:border-amber-500/40 transition-all flex flex-col justify-between"
          >
            <div>
              {/* FLIP CARD A5 + VELOURS */}
              <div className="mb-4 flex items-center justify-center">
                <div className="card-flip aspect-[148/210] h-64 cursor-pointer">
                  <div className="card-inner relative w-full h-full">
                    {/* FRONT */}
                    <div
                      className="card-front absolute inset-0 rounded-lg overflow-hidden relative"
                      style={{
                        background:
                          'radial-gradient(ellipse at center, #1f0808 0%, #0d0303 70%, #050101 100%)',
                        boxShadow:
                          'inset 0 0 40px rgba(0,0,0,0.8), inset 0 1px 0 rgba(212,175,55,0.1)',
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
                          backgroundImage: `url('${c.image_recto}')`,
                          backgroundSize: 'cover',
                        }}
                      />
                    </div>

                    {/* BACK */}
                    {c.image_verso && (
                      <div
                        className="card-back absolute inset-0 rounded-lg overflow-hidden relative"
                        style={{
                          background:
                            'radial-gradient(ellipse at center, #1f0808 0%, #0d0303 70%, #050101 100%)',
                          boxShadow:
                            'inset 0 0 40px rgba(0,0,0,0.8), inset 0 1px 0 rgba(212,175,55,0.1)',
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
                            backgroundImage: `url('${c.image_verso}')`,
                            backgroundSize: 'cover',
                          }}
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <span className="text-[9px] uppercase tracking-widest text-amber-400 font-bold">
                {[c.specialite, c.saison ? seasonLabel(c.saison) : null, c.ville]
                  .filter(Boolean)
                  .join(' • ')}
              </span>
              <h3 className="font-cinzel text-lg font-bold text-white">{c.titre}</h3>
              <p className="text-xs text-gray-400 mt-2 line-clamp-2">{c.description}</p>
            </div>
            <div className="mt-6 flex justify-between items-center pt-4 border-t border-white/5">
              <span className="text-sm font-bold text-white">
                {format(c.prix, (c.devise as CurrencyCode) || 'EUR')}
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
    </div>
  )
}