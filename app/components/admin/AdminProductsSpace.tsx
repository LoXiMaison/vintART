'use client'

import { useEffect, useRef, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Plus, Save, X, Pencil, Trash2, Star, Clock, Sparkles } from 'lucide-react'
import ImageUpload from './ImageUpload'
import { Product, ProductCategory } from '@/lib/types'
import ConfirmDialog from './ConfirmDialog'
import NoticeModal, { NoticeTone } from './NoticeModal'

function withVersion(url: string, version?: string | number | null) {
  if (!url || !version) return url
  const sep = url.includes('?') ? '&' : '?'
  return `${url}${sep}v=${encodeURIComponent(String(version))}`
}

const TITLES: Record<ProductCategory, string> = {
  totebag: 'Insertion & Gestion Tote Bags',
  other: 'Insertion & Gestion Autres Produits',
  carnet: 'Produits Carnets',
}

const HINTS: Record<ProductCategory, string> = {
  totebag:
    'Créez des Tote Bags Stars (compte à rebours limité) ou standards mis en avant. Ils apparaissent automatiquement dans le Catalogue.',
  other:
    "Objets dérivés culturels Vint'ART. Les produits mis en avant apparaissent dans la section « Autres Produits » et le Catalogue.",
  carnet: 'Produits de la catégorie Carnet.',
}

function emptyProduct(category: ProductCategory): Product {
  return {
    id: 'new',
    title: '',
    subtitle: '',
    description: '',
    price: 45,
    devise: 'EUR',
    category,
    sub_category: 'standard',
    season_name: null,
    recto_image_url: '',
    verso_image_url: null,
    is_featured: false,
    has_countdown: false,
    countdown_end_at: null,
    created_at: new Date().toISOString(),
  }
}

function toLocalInput(iso: string | null): string {
  if (!iso) return ''
  const d = new Date(iso)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export default function AdminProductsSpace({ category }: { category: 'totebag' | 'other' }) {
  const [items, setItems] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<Product | null>(null)
  const [creating, setCreating] = useState(false)
  const [saving, setSaving] = useState(false)
  const [draft, setDraft] = useState<Product>(emptyProduct(category))
  const [confirming, setConfirming] = useState<Product | null>(null)
  const [notice, setNotice] = useState<{ title: string; message?: string; tone: NoticeTone } | null>(null)
  const formRef = useRef<HTMLDivElement>(null)

  async function load() {
    setLoading(true)
    const supabase = createClient()
    const { data } = await supabase
      .from('products')
      .select('*')
      .eq('category', category)
      .order('created_at', { ascending: true })
    setItems((data || []) as Product[])
    setLoading(false)
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category])

  // Défile doucement vers le formulaire lors d'une édition / création.
  useEffect(() => {
    if ((creating || editing) && formRef.current) {
      formRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [creating, editing])

  function startCreate() {
    setEditing(null)
    setCreating(true)
    setDraft(emptyProduct(category))
  }

  function startEdit(p: Product) {
    setCreating(false)
    setEditing(p)
    setDraft({ ...p })
  }

  const update = (field: keyof Product, value: unknown) => {
    setDraft((d) => ({ ...d, [field]: value }))
  }

  async function save() {
    if (!draft.title.trim()) {
      setNotice({ title: 'Information', message: 'Le titre est obligatoire.', tone: 'info' })
      return
    }
    if (!draft.recto_image_url) {
      setNotice({ title: 'Information', message: "L'image Recto est obligatoire.", tone: 'info' })
      return
    }

    setSaving(true)
    const supabase = createClient()
    const payload = {
      title: draft.title,
      subtitle: draft.subtitle || null,
      description: draft.description || null,
      price: draft.price,
      devise: draft.devise,
      category,
      sub_category: draft.sub_category,
      season_name: draft.season_name || null,
      recto_image_url: draft.recto_image_url,
      verso_image_url: draft.verso_image_url || null,
      is_featured: draft.is_featured,
      has_countdown: draft.sub_category === 'star' ? draft.has_countdown : false,
      countdown_end_at:
        draft.sub_category === 'star' && draft.has_countdown ? draft.countdown_end_at : null,
    }

    const { error } = editing
      ? await supabase.from('products').update(payload).eq('id', editing.id)
      : await supabase.from('products').insert(payload)

    setSaving(false)
    if (error) {
      setNotice({ title: 'Erreur', message: error.message, tone: 'error' })
      return
    }
    setNotice({
      title: 'Produit enregistré',
      message: editing ? 'Le produit a été enregistré.' : 'Le produit a été créé.',
      tone: 'success',
    })
    setEditing(null)
    setCreating(false)
    load()
  }

  function remove(p: Product) {
    setConfirming(p)
  }

  async function doRemove() {
    if (!confirming) return
    const supabase = createClient()
    const { error } = await supabase.from('products').delete().eq('id', confirming.id)
    if (error) {
      setNotice({ title: 'Erreur', message: error.message, tone: 'error' })
      setConfirming(null)
      return
    }
    setNotice({ title: 'Produit supprimé', message: `« ${confirming.title} » a été supprimé.`, tone: 'success' })
    setConfirming(null)
    load()
  }

  async function toggleFeatured(p: Product) {
    const supabase = createClient()
    const { error } = await supabase
      .from('products')
      .update({ is_featured: !p.is_featured })
      .eq('id', p.id)
    if (error) {
      setNotice({ title: 'Erreur', message: error.message, tone: 'error' })
      return
    }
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
          <h2 className="text-xs font-bold uppercase tracking-wider text-amber-400">
            {TITLES[category]} ({items.length})
          </h2>
          <p className="text-[10px] text-gray-500 mt-0.5 max-w-2xl">{HINTS[category]}</p>
        </div>
        <button
          onClick={startCreate}
          className="px-4 py-2 rounded-lg bg-amber-500 text-black text-[11px] font-bold hover:bg-amber-400 flex items-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" /> Nouveau
        </button>
      </div>

      {(creating || editing) && (
        <div ref={formRef} className="bg-gray-900 p-4 rounded-xl border border-amber-500/40 space-y-3">
          <div className="flex justify-between items-center pb-2 border-b border-white/10">
            <h3 className="text-sm font-bold text-amber-300 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" />
              {editing ? 'Modifier — ' : 'Créer — '}
              {TITLES[category]}
            </h3>
            <button
              onClick={() => {
                setEditing(null)
                setCreating(false)
              }}
              className="text-gray-400 hover:text-white"
              aria-label="Fermer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className={labelClass}>Titre *</label>
              <input value={draft.title} onChange={(e) => update('title', e.target.value)} className={inputClass} />
            </div>
            <div className="col-span-2">
              <label className={labelClass}>Sous-titre</label>
              <input value={draft.subtitle || ''} onChange={(e) => update('subtitle', e.target.value)} className={inputClass} />
            </div>
            <div className="col-span-2">
              <label className={labelClass}>Description courte</label>
              <textarea rows={2} value={draft.description || ''} onChange={(e) => update('description', e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Prix *</label>
              <input type="number" value={draft.price} onChange={(e) => update('price', parseFloat(e.target.value) || 0)} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Devise</label>
              <select value={draft.devise || 'EUR'} onChange={(e) => update('devise', e.target.value)} className={inputClass}>
                <option value="EUR">EUR (€)</option>
                <option value="USD">USD ($)</option>
                <option value="TND">TND (DT)</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Type</label>
              <select value={draft.sub_category} onChange={(e) => update('sub_category', e.target.value)} className={inputClass}>
                <option value="standard">Standard (mis en avant)</option>
                <option value="star">Star (Édition limitée)</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Nom de saison / collection</label>
              <input value={draft.season_name || ''} onChange={(e) => update('season_name', e.target.value)} className={inputClass} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <ImageUpload label="Image Recto *" currentUrl={draft.recto_image_url || null} onUploaded={(url) => update('recto_image_url', url)} bucket="products" />
            <ImageUpload label="Image Verso" currentUrl={draft.verso_image_url || null} onUploaded={(url) => update('verso_image_url', url)} bucket="products" />
          </div>

          <div className="flex flex-wrap gap-4 pt-1">
            <label className="flex items-center gap-2 text-[11px] text-gray-300 cursor-pointer">
              <input type="checkbox" checked={draft.is_featured} onChange={(e) => update('is_featured', e.target.checked)} className="accent-amber-500" />
              Mettre en avant sur l&apos;accueil
            </label>
            {draft.sub_category === 'star' && (
              <label className="flex items-center gap-2 text-[11px] text-gray-300 cursor-pointer">
                <input type="checkbox" checked={draft.has_countdown} onChange={(e) => update('has_countdown', e.target.checked)} className="accent-amber-500" />
                <Clock className="w-3.5 h-3.5 text-amber-400" /> Compte à rebours limité
              </label>
            )}
          </div>

          {draft.sub_category === 'star' && draft.has_countdown && (
            <div>
              <label className={labelClass}>Date et heure de fin</label>
              <input
                type="datetime-local"
                value={toLocalInput(draft.countdown_end_at)}
                onChange={(e) => update('countdown_end_at', e.target.value ? new Date(e.target.value).toISOString() : null)}
                className={inputClass}
              />
              <p className="text-[10px] text-amber-300/90 bg-amber-500/10 border border-amber-500/30 rounded p-2 mt-1">
                ⏳ À la fin du décompte, ce visuel disparaîtra automatiquement du site.
              </p>
            </div>
          )}

          <div className="flex gap-2 pt-2 border-t border-white/10">
            <button onClick={save} disabled={saving} className="px-4 py-2 rounded bg-amber-500 text-black text-[11px] font-bold hover:bg-amber-400 disabled:opacity-50 flex items-center gap-1.5">
              <Save className="w-3 h-3" /> {saving ? 'Enregistrement…' : editing ? 'Enregistrer' : 'Créer'}
            </button>
            <button onClick={() => { setEditing(null); setCreating(false) }} className="px-4 py-2 rounded bg-white/5 text-gray-300 text-[11px] hover:bg-white/10 flex items-center gap-1.5">
              <X className="w-3 h-3" /> Annuler
            </button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {items.length === 0 && (
          <p className="text-gray-500 text-sm text-center py-8">
            Aucun produit dans cet espace pour l&apos;instant.
          </p>
        )}
        {items.map((p) => (
          <div key={p.id} className="bg-gray-900/80 p-3 rounded-xl border border-white/10 flex flex-wrap justify-between gap-3">
            <div className="flex items-center gap-3 flex-grow min-w-0">
              <div className="w-11 aspect-[148/210] rounded-md bg-cover bg-center border border-white/10 shrink-0" style={{ backgroundImage: `url('${withVersion(p.recto_image_url, p.updated_at ?? p.created_at)}')` }} />
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-bold text-white text-sm truncate">{p.title}</h3>
                  {p.sub_category === 'star' && <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400 shrink-0" />}
                  {p.is_featured && (
                    <span className="px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
                      En avant
                    </span>
                  )}
                  {p.has_countdown && (
                    <span className="px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-amber-500/10 text-amber-300 border border-amber-500/30">
                      Limitée
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-gray-400 truncate">
                  {p.price} {p.devise || 'EUR'} • {p.sub_category} • {p.season_name || '—'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap justify-end">
              <button onClick={() => toggleFeatured(p)} className={`px-2.5 py-1.5 rounded text-[10px] font-semibold flex items-center gap-1 ${p.is_featured ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-white/5 text-gray-400 border border-white/10 hover:text-white'}`}>
                <Star className="w-3 h-3" /> {p.is_featured ? 'En avant' : 'Mettre en avant'}
              </button>
              <button onClick={() => startEdit(p)} className="px-2.5 py-1.5 rounded bg-amber-500/20 text-amber-300 text-[10px] font-semibold border border-amber-500/40 hover:bg-amber-500/30 flex items-center gap-1">
                <Pencil className="w-3 h-3" /> Modifier
              </button>
              <button onClick={() => remove(p)} className="px-2.5 py-1.5 rounded bg-red-500/20 text-red-300 text-[10px] font-semibold border border-red-500/40 hover:bg-red-500/30 flex items-center gap-1">
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={!!confirming}
        title="Supprimer ce produit ?"
        message={confirming ? `Le produit « ${confirming.title} » sera définitivement supprimé.` : undefined}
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
