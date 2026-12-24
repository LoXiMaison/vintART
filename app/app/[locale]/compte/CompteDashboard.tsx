'use client'

import { useEffect, useState, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { RealtimePostgresChangesPayload } from '@supabase/supabase-js'
import { useLocale, useTranslations } from 'next-intl'
import { useCurrency } from '@/lib/currency/CurrencyContext'
import NoticeModal from '@/components/admin/NoticeModal'
import {
  Package,
  MessageSquare,
  LogOut,
  Send,
  CheckCircle2,
  Scissors,
  Plane,
  Truck,
  Star,
  X,
  Camera,
  Loader2,
} from 'lucide-react'

type Order = {
  id: string
  numero_suivi: string
  client_nom: string
  client_email: string
  client_phone: string
  carnet_titre: string | null
  statut: string
  montant_total: number
  initiales_gravure: string | null
  numero_vol: string | null
  date_atterrissage: string | null
  created_at: string
  livraison: string | null
}

type Message = {
  id: string
  order_id: string
  sender_type: 'client' | 'admin'
  message: string
  created_at: string
}

export default function CompteDashboard({
  order,
  onLogout,
}: {
  order: Order
  onLogout: () => void
}) {
  const t = useTranslations('compte')
  const { format } = useCurrency()
  const locale = useLocale()
  const [messages, setMessages] = useState<Message[]>([])
  const [newMessage, setNewMessage] = useState('')
  const [sending, setSending] = useState(false)
  const chatRef = useRef<HTMLDivElement>(null)

  // Historique complet du client fidèle (commandes & livraisons).
  const [history, setHistory] = useState<Order[]>([])
  const [historyLoading, setHistoryLoading] = useState(true)

  // Témoignage client
  const [temoignageOpen, setTemoignageOpen] = useState(false)
  const [temoignageText, setTemoignageText] = useState('')
  const [temoignageAvatar, setTemoignageAvatar] = useState<string | null>(null)
  const [temoignageUploading, setTemoignageUploading] = useState(false)
  const [temoignageSubmitting, setTemoignageSubmitting] = useState(false)

  // NoticeModal (remplace les alert() natifs) pour les erreurs / succès témoignage.
  const [notice, setNotice] = useState<{
    open: boolean
    title: string
    tone: 'info' | 'error' | 'success'
  }>({ open: false, title: '', tone: 'info' })

  const currentStep =
    order.statut === 'Livré'
      ? 3
      : order.statut === 'Prêt Aéroport'
        ? 2
        : order.statut === 'En confection'
          ? 1
          : 0

  const isAeroport = order.livraison === 'aeroport'
  const STEPS = [
    { label: t('step_recue'), icon: Package },
    { label: t('step_confection'), icon: Scissors },
    {
      label: isAeroport ? t('step_aeroport') : t('step_domicile'),
      icon: isAeroport ? Plane : Truck,
    },
  ]

  useEffect(() => {
    const supabase = createClient()

    async function loadMessages() {
      const { data } = await supabase
        .from('order_messages')
        .select('*')
        .eq('order_id', order.id)
        .order('created_at', { ascending: true })
      setMessages((data || []) as Message[])
    }

    loadMessages()

    const channel = supabase
      .channel(`chat-${order.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'order_messages',
          filter: `order_id=eq.${order.id}`,
        },
        (payload: RealtimePostgresChangesPayload<Record<string, unknown>>) => {
          setMessages((prev) => [...prev, payload.new as Message])
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [order.id])

  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight
    }
  }, [messages])

  // Charge l'historique du client fidèle (email et/ou téléphone normalisés),
  // avec filtrage strict côté base (PostgREST / RLS).
  useEffect(() => {
    const supabase = createClient()
    const email = (order.client_email || '').trim().toLowerCase()
    const phone = (order.client_phone || '').replace(/\D/g, '')

    async function loadHistory() {
      const results: Order[] = []
      const seen = new Set<string>()
      const push = (rows: Order[]) => {
        rows.forEach((r) => {
          if (!seen.has(r.id)) {
            seen.add(r.id)
            results.push(r)
          }
        })
      }

      if (email) {
        const { data } = await supabase
          .from('orders')
          .select('*')
          .eq('client_email', email)
          .order('created_at', { ascending: false })
        push((data || []) as Order[])
      }
      if (phone) {
        const { data } = await supabase
          .from('orders')
          .select('*')
          .eq('client_phone', phone)
          .order('created_at', { ascending: false })
        push((data || []) as Order[])
      }

      results.sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      )
      setHistory(results)
      setHistoryLoading(false)
    }

    loadHistory()
  }, [order.client_email, order.client_phone])

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault()
    if (!newMessage.trim() || sending) return

    setSending(true)
    const supabase = createClient()
    const { error } = await supabase.from('order_messages').insert({
      order_id: order.id,
      sender_type: 'client',
      message: newMessage.trim(),
    })

    if (!error) setNewMessage('')
    setSending(false)
  }

  async function handleAvatarUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setTemoignageUploading(true)
    const supabase = createClient()
    const ext = file.name.split('.').pop()
    const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`
    const { error } = await supabase.storage
      .from('avatars')
      .upload(fileName, file, { cacheControl: '3600', upsert: false })
    if (error) {
      setNotice({ open: true, title: t('temoignage_error'), tone: 'error' })
      setTemoignageUploading(false)
      return
    }
    const { data } = supabase.storage.from('avatars').getPublicUrl(fileName)
    setTemoignageAvatar(data.publicUrl)
    setTemoignageUploading(false)
  }

  async function publishTestimonial() {
    if (!temoignageText.trim() || temoignageSubmitting) return
    setTemoignageSubmitting(true)
    const supabase = createClient()
    const { error } = await supabase.from('testimonials').insert({
      author_name: order.client_nom,
      avatar_url: temoignageAvatar,
      content: temoignageText.trim(),
      is_featured: false,
    })
    setTemoignageSubmitting(false)
    if (error) {
      setNotice({ open: true, title: t('temoignage_error'), tone: 'error' })
      return
    }
    setTemoignageOpen(false)
    setTemoignageText('')
    setTemoignageAvatar(null)
    setNotice({ open: true, title: t('temoignage_success'), tone: 'success' })
  }

  return (
    <div className="max-w-4xl mx-auto p-6 sm:p-8 py-12 space-y-6">
      <div className="bg-gradient-to-b from-gray-900 to-black p-6 rounded-2xl border border-white/10">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b border-white/10">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300 font-cinzel text-xl font-bold">
              VIP
            </div>
            <div>
              <h1 className="font-cinzel text-xl font-bold text-white">
                {t('bonjour')}, {order.client_nom}
              </h1>
              <p className="text-xs text-gray-400 font-mono">{order.numero_suivi}</p>
              {history.length > 1 && (
                <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[9px] font-bold uppercase tracking-wider">
                  {t('client_fidele', { count: history.length })}
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setTemoignageOpen(true)}
              className="px-3 py-1.5 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-300 text-[11px] font-semibold hover:bg-amber-500/30 flex items-center gap-1.5"
            >
              <Star className="w-3.5 h-3.5" /> {t('temoignage_button')}
            </button>
            <button
              onClick={onLogout}
              className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-gray-300 text-[11px] hover:bg-white/10 flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" /> {t('deconnexion')}
            </button>
          </div>
        </div>

        <div className="mt-6 space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-2">
            <Package className="w-4 h-4" /> {t('commande_title')}
          </h2>
          <div className="bg-black/60 p-4 rounded-xl border border-white/5 space-y-3">
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-400">{t('carnet')}</span>
              <span className="text-white font-bold">{order.carnet_titre || '—'}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-400">{t('montant')}</span>
              <span className="text-amber-300 font-bold">
                {format(order.montant_total, 'EUR')}
              </span>
            </div>
            {order.numero_vol && (
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-400">{t('vol')}</span>
                <span className="text-white font-mono">{order.numero_vol}</span>
              </div>
            )}
            {order.date_atterrissage && (
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-400">{t('arrivee')}</span>
                <span className="text-white">
                  {new Date(order.date_atterrissage).toLocaleDateString(locale === 'en' ? 'en-US' : 'fr-FR')}
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="mt-6 space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-amber-400">
            {t('suivi_title')}
          </h2>
          <div className="grid grid-cols-3 gap-2">
            {STEPS.map((step, i) => {
              const Icon = step.icon
              const done = i <= currentStep
              const current = i === currentStep
              return (
                <div
                  key={step.label}
                  className={`p-3 rounded-xl border text-center space-y-1.5 transition-all ${
                    done
                      ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                      : 'bg-white/5 border-white/10 text-gray-500'
                  } ${current ? 'animate-pulse' : ''}`}
                >
                  {done ? (
                    <CheckCircle2 className="w-4 h-4 mx-auto" />
                  ) : (
                    <Icon className="w-4 h-4 mx-auto" />
                  )}
                  <p className="text-[10px] font-bold">{step.label}</p>
                </div>
              )
            })}
          </div>

          {order.statut === 'Livré' && (
            <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-bold uppercase tracking-wider flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" /> {t('livraison_valider')}
            </div>
          )}
        </div>
      </div>

      {history.length > 0 && (
        <div className="bg-gradient-to-b from-gray-900 to-black p-6 rounded-2xl border border-white/10 space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-2">
            <Package className="w-4 h-4" /> {t('historique_title')}
          </h2>
          {historyLoading ? (
            <p className="text-xs text-gray-500">{t('chargement')}</p>
          ) : (
            <div className="space-y-2">
              {history.map((o) => (
                <div
                  key={o.id}
                  className={`p-3 rounded-lg border ${
                    o.id === order.id
                      ? 'border-amber-500/40 bg-amber-500/10'
                      : 'border-white/5 bg-black/40'
                  }`}
                >
                  <div className="flex justify-between items-center gap-2">
                    <span className="font-mono text-[10px] text-amber-300">{o.numero_suivi}</span>
                    <span
                      className={`text-[9px] font-bold uppercase ${
                        o.statut === 'Livré' ? 'text-emerald-300' : 'text-gray-400'
                      }`}
                    >
                      {o.statut === 'Livré' ? t('livraison_valider') : o.statut}
                    </span>
                  </div>
                  <p className="text-xs text-white mt-1">{o.carnet_titre || '—'}</p>
                  <p className="text-[10px] text-gray-500">
                    {new Date(o.created_at).toLocaleDateString(locale === 'en' ? 'en-US' : 'fr-FR')}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="bg-gradient-to-b from-gray-900 to-black p-6 rounded-2xl border border-white/10 space-y-4">
        <h2 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-2">
          <MessageSquare className="w-4 h-4" /> {t('chat_title')}
        </h2>

        <div
          ref={chatRef}
          className="h-72 bg-black/60 rounded-xl p-3 border border-white/10 overflow-y-auto space-y-2"
        >
          {messages.length === 0 && (
            <p className="text-center text-gray-500 text-xs italic py-8">
              {t('chat_vide')}
            </p>
          )}
          {messages.map((m) => (
            <div
              key={m.id}
              className={`p-2.5 rounded-lg max-w-[80%] text-xs ${
                m.sender_type === 'client'
                  ? 'bg-amber-500/20 border border-amber-500/30 text-amber-100 ml-auto text-right'
                  : 'bg-white/5 border border-white/10 text-gray-300'
              }`}
            >
              <span className="text-[9px] font-bold text-amber-400 block mb-0.5">
                {m.sender_type === 'client' ? t('chat_vous') : t('chat_atelier')}
              </span>
              {m.message}
            </div>
          ))}
        </div>

        <form onSubmit={sendMessage} className="flex gap-2">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder={t('chat_placeholder')}
            className="flex-grow bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
          />
          <button
            type="submit"
            disabled={sending || !newMessage.trim()}
            className="px-4 py-2 bg-amber-500 text-black text-xs font-bold rounded-xl hover:bg-amber-400 disabled:opacity-50 flex items-center gap-1.5"
          >
            <Send className="w-3.5 h-3.5" /> {t('chat_envoyer')}
          </button>
        </form>
      </div>

      {/* MODALE TÉMOIGNAGE */}
      {temoignageOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setTemoignageOpen(false)} aria-hidden="true" />
          <div className="relative bg-[#111318] border border-amber-500/30 rounded-2xl w-full max-w-lg p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center">
              <h3 className="font-cinzel text-lg font-bold text-white">{t('temoignage_title')}</h3>
              <button onClick={() => setTemoignageOpen(false)} className="w-9 h-9 rounded-full bg-white/5 border border-white/10 text-gray-400 hover:text-white flex items-center justify-center" aria-label="Fermer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-[10px] text-gray-400 mb-1.5">{t('temoignage_photo')}</label>
              <div className="flex items-center gap-3">
                {temoignageAvatar ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={temoignageAvatar} alt="Avatar" className="w-12 h-12 rounded-full object-cover border border-amber-500/40" />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-amber-500/15 border border-amber-500/40 flex items-center justify-center">
                    <Camera className="w-5 h-5 text-amber-400" />
                  </div>
                )}
                <label className="flex-grow cursor-pointer bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg px-3 py-2 text-[11px] text-gray-300 flex items-center justify-center gap-2">
                  {temoignageUploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Camera className="w-3.5 h-3.5" />}
                  {temoignageUploading ? t('temoignage_uploading') : t('temoignage_upload')}
                  <input type="file" accept="image/*" onChange={handleAvatarUpload} disabled={temoignageUploading} className="hidden" />
                </label>
              </div>
            </div>

            <div>
              <label className="block text-[10px] text-gray-400 mb-1.5">{t('temoignage_placeholder')}</label>
              <textarea
                rows={4}
                value={temoignageText}
                onChange={(e) => setTemoignageText(e.target.value)}
                className="w-full bg-black/60 border border-white/15 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400 resize-none"
                placeholder={t('temoignage_placeholder')}
              />
            </div>

            <button
              onClick={publishTestimonial}
              disabled={temoignageSubmitting || !temoignageText.trim()}
              className="w-full py-3 rounded-xl font-semibold text-xs tracking-wider uppercase bg-gold-btn text-black shadow-lg hover:brightness-110 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {temoignageSubmitting ? '...' : t('temoignage_publish')}
            </button>
          </div>
        </div>
      )}
      {notice.open && (
        <NoticeModal
          open={notice.open}
          title={notice.title}
          tone={notice.tone}
          onClose={() =>
            setNotice({ open: false, title: '', tone: 'info' })
          }
        />
      )}
    </div>
  )
}