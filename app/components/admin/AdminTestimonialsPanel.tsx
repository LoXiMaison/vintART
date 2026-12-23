'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Plus, Trash2, Star, Quote } from 'lucide-react'
import ImageUpload from './ImageUpload'
import { Testimonial } from '@/lib/types'
import ConfirmDialog from './ConfirmDialog'
import NoticeModal, { NoticeTone } from './NoticeModal'

const MAX_FEATURED = 5

export default function AdminTestimonialsPanel() {
  const [items, setItems] = useState<Testimonial[]>([])
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [name, setName] = useState('')
  const [avatar, setAvatar] = useState<string | null>(null)
  const [content, setContent] = useState('')
  const [saving, setSaving] = useState(false)
  const [confirming, setConfirming] = useState<Testimonial | null>(null)
  const [notice, setNotice] = useState<{ title: string; message?: string; tone: NoticeTone } | null>(null)

  async function load() {
    setLoading(true)
    const supabase = createClient()
    const { data } = await supabase
      .from('testimonials')
      .select('*')
      .order('created_at', { ascending: false })
    setItems((data || []) as Testimonial[])
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  async function add() {
    if (!name.trim() || !content.trim()) {
      setNotice({ title: 'Information', message: 'Le nom et le témoignage sont obligatoires.', tone: 'info' })
      return
    }
    setSaving(true)
    const supabase = createClient()
    const { error } = await supabase.from('testimonials').insert({
      author_name: name.trim(),
      avatar_url: avatar,
      content: content.trim(),
      is_featured: false,
    })
    setSaving(false)
    if (error) {
      setNotice({ title: 'Erreur', message: error.message, tone: 'error' })
      return
    }
    setNotice({ title: 'Témoignage ajouté', message: 'Le témoignage a été enregistré.', tone: 'success' })
    setName('')
    setAvatar(null)
    setContent('')
    setFormOpen(false)
    load()
  }

  async function toggleFeatured(x: Testimonial) {
    const supabase = createClient()
    if (!x.is_featured) {
      const featuredCount = items.filter((i) => i.is_featured).length
      if (featuredCount >= MAX_FEATURED) {
        setNotice({ title: 'Limite atteinte', message: `Maximum ${MAX_FEATURED} témoignages mis en avant sur l'accueil.`, tone: 'info' })
        return
      }
    }
    const { error } = await supabase
      .from('testimonials')
      .update({ is_featured: !x.is_featured })
      .eq('id', x.id)
    if (error) {
      setNotice({ title: 'Erreur', message: error.message, tone: 'error' })
      return
    }
    load()
  }

  function remove(x: Testimonial) {
    setConfirming(x)
  }

  async function doRemove() {
    if (!confirming) return
    const supabase = createClient()
    const { error } = await supabase.from('testimonials').delete().eq('id', confirming.id)
    if (error) {
      setNotice({ title: 'Erreur', message: error.message, tone: 'error' })
      setConfirming(null)
      return
    }
    setNotice({ title: 'Témoignage supprimé', message: `Le témoignage de ${confirming.author_name} a été supprimé.`, tone: 'success' })
    setConfirming(null)
    load()
  }

  const inputClass =
    'w-full bg-black border border-white/10 rounded px-2 py-1.5 text-xs text-white focus:outline-none focus:border-amber-400'
  const labelClass = 'block text-[10px] text-gray-400 mb-1'

  if (loading) return <p className="text-gray-400 text-sm">Chargement...</p>

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap justify-between items-center gap-3">
        <div>
          <h2 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-2">
            <Quote className="w-4 h-4" /> Témoignages Clients ({items.length})
          </h2>
          <p className="text-[10px] text-gray-500 mt-0.5 max-w-2xl">
            Témoignages publiés par les clients (Mon Cabinet Privé) ou ajoutés manuellement.
            {items.filter((i) => i.is_featured).length}/{MAX_FEATURED} mis en avant sur l&apos;accueil.
          </p>
        </div>
        <button
          onClick={() => setFormOpen((v) => !v)}
          className="px-4 py-2 rounded-lg bg-amber-500 text-black text-[11px] font-bold hover:bg-amber-400 flex items-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" /> Ajouter manuellement
        </button>
      </div>

      {formOpen && (
        <div className="bg-gray-900 p-4 rounded-xl border border-amber-500/40 space-y-3">
          <div className="grid grid-cols-1 gap-3">
            <div>
              <label className={labelClass}>Nom du client</label>
              <input value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
            </div>
            <ImageUpload label="Photo / Avatar" currentUrl={avatar} onUploaded={setAvatar} bucket="avatars" />
            <div>
              <label className={labelClass}>Témoignage</label>
              <textarea rows={3} value={content} onChange={(e) => setContent(e.target.value)} className={inputClass} />
            </div>
          </div>
          <button
            onClick={add}
            disabled={saving}
            className="px-4 py-2 rounded bg-amber-500 text-black text-[11px] font-bold hover:bg-amber-400 disabled:opacity-50"
          >
            {saving ? 'Ajout…' : 'Ajouter le témoignage'}
          </button>
        </div>
      )}

      <div className="space-y-3">
        {items.length === 0 && (
          <p className="text-gray-500 text-sm text-center py-8">Aucun témoignage pour l&apos;instant.</p>
        )}
        {items.map((x) => (
          <div key={x.id} id={`testimonial-${x.id}`} className="bg-gray-900/80 p-3 rounded-xl border border-white/10 flex flex-wrap justify-between gap-3">
            <div className="flex items-start gap-3 flex-grow min-w-0">
              {x.avatar_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={x.avatar_url} alt={x.author_name} className="w-10 h-10 rounded-full object-cover border border-amber-500/40 shrink-0" />
              ) : (
                <div className="w-10 h-10 rounded-full bg-amber-500/15 border border-amber-500/40 flex items-center justify-center text-amber-300 font-bold text-sm shrink-0">
                  {x.author_name.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-bold text-white text-sm">{x.author_name}</h3>
                  {x.is_featured && (
                    <span className="px-2 py-0.5 rounded text-[9px] font-bold uppercase bg-amber-500/20 text-amber-300 border border-amber-500/40">
                      En avant
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-gray-400 line-clamp-2 mt-0.5">« {x.content} »</p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap justify-end">
              <button
                onClick={() => toggleFeatured(x)}
                className={`px-2.5 py-1.5 rounded text-[10px] font-semibold flex items-center gap-1 ${
                  x.is_featured
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                    : 'bg-white/5 text-gray-400 border border-white/10 hover:text-white'
                }`}
              >
                <Star className="w-3 h-3" /> {x.is_featured ? 'En avant' : 'Mettre en avant'}
              </button>
              <button
                onClick={() => remove(x)}
                className="px-2.5 py-1.5 rounded bg-red-500/20 text-red-300 text-[10px] font-semibold border border-red-500/40 hover:bg-red-500/30 flex items-center gap-1"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={!!confirming}
        title="Supprimer ce témoignage ?"
        message={confirming ? `Le témoignage de « ${confirming.author_name} » sera définitivement supprimé.` : undefined}
        confirmLabel="Supprimer"
        danger
        onConfirm={doRemove}
        onCancel={() => setConfirming(null)}
      />

      <NoticeModal
        open={!!notice}
        title={notice?.title || ''}
        message={notice?.message}
        tone={notice?.tone || 'info'}
        onClose={() => setNotice(null)}
      />
    </div>
  )
}
