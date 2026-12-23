'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useLocale, useTranslations } from 'next-intl'
import LivraisonSelector, { LivraisonMode } from '@/components/LivraisonSelector'
import { useCurrency, CurrencyCode } from '@/lib/currency/CurrencyContext'
import {
  ShoppingBag,
  Truck,
  Plane,
  Banknote,
  Building2,
  CheckCircle2,
  Sparkles,
} from 'lucide-react'

type Carnet = {
  id: string
  titre?: string
  title?: string
  subtitle?: string | null
  prix?: number
  price?: number
  devise: string | null
  image_recto?: string
  recto_image_url?: string
  saison?: string | null
  season_name?: string | null
  ville?: string | null
  category?: string | null
  source?: 'carnets' | 'products'
}

function withVersion(url: string, version?: string | number | null) {
  if (!url || !version) return url
  const sep = url.includes('?') ? '&' : '?'
  return `${url}${sep}v=${encodeURIComponent(String(version))}`
}

export default function CommandeForm({ carnet }: { carnet: Carnet }) {
  const t = useTranslations('commande')
  const tLiv = useTranslations('livraison')
  const tPay = useTranslations('paiement')
  const { format } = useCurrency()
  const locale = useLocale()

  const [nom, setNom] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [adresse, setAdresse] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [livraison, setLivraison] = useState<LivraisonMode>('domicile')
  const [numeroVol, setNumeroVol] = useState('')
  const [dateAtterrissage, setDateAtterrissage] = useState('')

  const itemTitle = carnet.titre ?? carnet.title ?? ''
  const itemPrice = carnet.prix ?? carnet.price ?? 0
  const itemImage = carnet.image_recto ?? carnet.recto_image_url ?? ''
  const itemSeason = carnet.saison ?? carnet.season_name ?? ''
  const isFromCarnets =
  carnet.source === 'carnets' ||
  (carnet.source !== 'products' &&
    !carnet.category &&
    !carnet.subtitle &&
    !carnet.season_name &&
    !carnet.recto_image_url &&
    !(carnet.image_recto ?? '').includes('/products/') &&
    (Boolean(carnet.saison) ||
      Boolean(carnet.ville) ||
      (carnet.image_recto ?? '').includes('/carnets/')))

  function generateTrackingNumber() {
    const n = Math.floor(10000 + Math.random() * 90000)
    return `#CMD-${n}`
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    if (livraison === 'aeroport' && (!numeroVol || !dateAtterrissage)) {
      setError(
        tLiv('vol_label').replace(' *', '') +
          ' / ' +
          tLiv('date_label').replace(' *', '')
      )
      setLoading(false)
      return
    }

    const supabase = createClient()
    const numeroSuivi = generateTrackingNumber()
    // Normalisation : email et téléphone rattachent les commandes au même
    // client fidèle (sans créer un compte séparé à chaque achat).
    const clientEmail = email.trim().toLowerCase()
    const clientPhone = phone.replace(/\D/g, '')
    console.log('isFromCarnets:', isFromCarnets, 'carnet_id envoyé:', isFromCarnets ? carnet.id : null, 'product_id envoyé:', isFromCarnets ? null : carnet.id)

    const { error } = await supabase.from('orders').insert({
      numero_suivi: numeroSuivi,
      client_nom: nom.trim(),
      client_email: clientEmail,
      client_phone: clientPhone,
      carnet_id: isFromCarnets ? carnet.id : null,
      product_id: isFromCarnets ? null : carnet.id,
      carnet_titre: itemTitle,
      statut: 'En confection',
      montant_total: itemPrice,
      paiement_methode: 'cod',
      livraison,
      numero_vol: livraison === 'aeroport' ? numeroVol : null,
      date_atterrissage: livraison === 'aeroport' ? dateAtterrissage : null,
    })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    setSuccess(numeroSuivi)
    setLoading(false)
  }

  if (success) {
    return (
      <div className="max-w-3xl mx-auto p-6 sm:p-8 py-16">
        <div className="bg-gradient-to-b from-gray-900 to-black p-8 rounded-2xl border border-amber-500/40 gold-glow text-center space-y-5">
          <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center">
            <CheckCircle2 className="w-8 h-8 text-emerald-400" />
          </div>
          <h2 className="font-cinzel text-2xl font-bold text-white">
            {t('success_title')}
          </h2>
          <p className="text-sm text-gray-400">{t('success_desc')}</p>
          <div className="bg-black/60 p-4 rounded-xl border border-amber-500/30">
            <p className="text-[10px] uppercase tracking-widest text-gray-400 mb-1">
              {t('success_numero')}
            </p>
            <p className="font-mono text-2xl font-bold text-amber-300">
              {success}
            </p>
          </div>
          <p className="text-xs text-gray-500">{t('success_note')}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto p-6 sm:p-8 py-12 space-y-8">
      <div className="text-center space-y-2">
        <span className="text-xs uppercase tracking-[0.3em] text-amber-400 font-bold">
          {t('badge')}
        </span>
        <h1 className="font-cinzel text-3xl sm:text-4xl font-bold text-white">
          {itemTitle}
        </h1>
        <p className="text-xs text-gray-400">
          {[itemSeason, carnet.ville].filter(Boolean).join(' • ')}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form
          onSubmit={handleSubmit}
          className="bg-gradient-to-b from-gray-900 to-black p-6 rounded-2xl border border-white/10 space-y-4"
        >
          <h2 className="text-xs font-bold text-amber-300 uppercase tracking-wider">
            {t('coordonnees_title')}
          </h2>

          <input
            type="text"
            value={nom}
            onChange={(e) => setNom(e.target.value)}
            required
            placeholder={t('nom')}
            className="w-full bg-black/60 border border-white/15 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400"
          />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder={t('email')}
            className="w-full bg-black/60 border border-white/15 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400"
          />
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
            placeholder={t('telephone')}
            className="w-full bg-black/60 border border-white/15 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400"
          />
          <input
            type="text"
            value={adresse}
            onChange={(e) => setAdresse(e.target.value)}
            placeholder={t('adresse')}
            className="w-full bg-black/60 border border-white/15 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400"
          />

          <LivraisonSelector
            mode={livraison}
            onChange={setLivraison}
            numeroVol={numeroVol}
            onNumeroVolChange={setNumeroVol}
            dateAtterrissage={dateAtterrissage}
            onDateAtterrissageChange={setDateAtterrissage}
          />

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
            <ShoppingBag className="w-4 h-4" />
            {loading
              ? '...'
              : `${t('confirmer')} — ${format(itemPrice, (carnet.devise as CurrencyCode) || 'EUR')}`}
          </button>
        </form>

        <div className="space-y-4">
          <div className="bg-gradient-to-b from-gray-900 to-black p-4 rounded-2xl border border-white/10 flex items-center gap-4">
            <div
              className="w-20 h-20 rounded-xl bg-cover bg-center border border-white/10 shrink-0"
              style={{ backgroundImage: `url('${withVersion(itemImage, itemTitle)}')` }}
            />
            <div>
              <h3 className="font-cinzel text-lg font-bold text-white">
                {itemTitle}
              </h3>
              <p className="text-sm text-amber-400 font-bold mt-1">
                {format(itemPrice, (carnet.devise as CurrencyCode) || 'EUR')}
              </p>
            </div>
          </div>

          <div className="bg-gradient-to-br from-amber-950/30 to-black p-5 rounded-2xl border border-amber-500/30 space-y-3">
            <div className="flex items-center gap-2 text-amber-300">
              <Sparkles className="w-4 h-4" />
              <h3 className="text-xs font-bold uppercase tracking-wider">
                {tPay('livraison_titre')}
              </h3>
            </div>
            <div className="space-y-2.5 text-[11px] text-gray-300 leading-relaxed">
              <div className="flex items-start gap-2">
                <Truck className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                <p>
                  <strong className="text-white">
                    {tPay('livraison_domicile_titre')}
                  </strong>{' '}
                  — {tPay('livraison_domicile_desc')}
                </p>
              </div>
              <div className="flex items-start gap-2">
                <Plane className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                <p>
                  <strong className="text-white">
                    {tPay('livraison_aeroport_titre')}
                  </strong>{' '}
                  — {tPay('livraison_aeroport_desc')}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-black/60 p-5 rounded-2xl border border-white/10 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">
              {tPay('titre')}
            </h3>

            <div className="flex items-start gap-3 p-3 rounded-xl bg-amber-500/10 border border-amber-500/40">
              <Banknote className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div className="flex-grow">
                <div className="flex items-center gap-2">
                  <p className="text-xs font-bold text-white">{tPay('cod')}</p>
                  <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-bold uppercase">
                    {tPay('disponible')}
                  </span>
                </div>
                <p className="text-[10px] text-gray-400 mt-0.5">
                  {tPay('cod_desc')}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-xl bg-white/5 border border-white/10 opacity-70">
              <Building2 className="w-5 h-5 text-gray-500 shrink-0 mt-0.5" />
              <div className="flex-grow">
                <div className="flex items-center gap-2">
                  <p className="text-xs font-bold text-gray-300">
                    {tPay('virement')}
                  </p>
                  <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[9px] font-bold uppercase">
                    {tPay('bientot')}
                  </span>
                </div>
                <p className="text-[10px] text-gray-500 mt-0.5 italic">
                  {tPay('virement_desc')}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}