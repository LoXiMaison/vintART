'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useTranslations } from 'next-intl'
import { KeyRound, LogIn } from 'lucide-react'
import CompteDashboard from './CompteDashboard'

export default function ComptePage() {
  const t = useTranslations('compte')
  const [numeroSuivi, setNumeroSuivi] = useState('')
  const [phone, setPhone] = useState('')
  const [order, setOrder] = useState<any | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const supabase = createClient()
    const numero = numeroSuivi.trim().toUpperCase()
    const phoneNormalized = phone.replace(/\D/g, '')
    const phoneTrimmed = phone.trim()

    // Requête stricte : numéro de suivi + téléphone normalisé (nouveaux formats).
    let { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('numero_suivi', numero)
      .eq('client_phone', phoneNormalized)
      .single()

    // Rétro-compatibilité : anciennes commandes au téléphone non normalisé.
    if ((error || !data) && phoneTrimmed !== phoneNormalized) {
      const retry = await supabase
        .from('orders')
        .select('*')
        .eq('numero_suivi', numero)
        .eq('client_phone', phoneTrimmed)
        .single()
      data = retry.data
      error = retry.error
    }

    if (error || !data) {
      setError(t('erreur'))
      setLoading(false)
      return
    }

    setOrder(data)
    setLoading(false)
  }

  if (order) {
    return <CompteDashboard order={order} onLogout={() => setOrder(null)} />
  }

  return (
    <div className="max-w-md mx-auto p-6 py-24">
      <div className="bg-gradient-to-b from-gray-900 to-black p-8 rounded-2xl border border-amber-500/30 gold-glow space-y-6">
        <div className="text-center space-y-2">
          <div className="w-16 h-16 mx-auto rounded-full bg-amber-500/20 border border-amber-500/40 flex items-center justify-center">
            <KeyRound className="w-8 h-8 text-amber-400" />
          </div>
          <h1 className="font-cinzel text-2xl font-bold text-white">
            {t('title')}
          </h1>
          <p className="text-xs text-gray-400">{t('subtitle')}</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-[10px] text-gray-400 uppercase tracking-wider mb-1.5">
              {t('numero_label')}
            </label>
            <input
              type="text"
              value={numeroSuivi}
              onChange={(e) => setNumeroSuivi(e.target.value)}
              required
              placeholder={t('numero_placeholder')}
              className="w-full bg-black/60 border border-white/15 rounded-xl px-3 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-amber-400"
            />
          </div>
          <div>
            <label className="block text-[10px] text-gray-400 uppercase tracking-wider mb-1.5">
              {t('telephone_label')}
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
              placeholder={t('telephone_placeholder')}
              className="w-full bg-black/60 border border-white/15 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400"
            />
          </div>

          {error && (
            <p className="text-xs text-red-400 bg-red-950/30 border border-red-500/30 rounded-lg p-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl font-semibold text-xs tracking-wider uppercase bg-gold-btn text-black shadow-lg hover:brightness-110 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <LogIn className="w-4 h-4" />
            {loading ? t('verification') : t('acceder')}
          </button>
        </form>

        <p className="text-[10px] text-gray-500 text-center italic">
          {t('note')}
        </p>
      </div>
    </div>
  )
}