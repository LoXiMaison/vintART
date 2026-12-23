'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Plus, Trash2, Building2 } from 'lucide-react'
import ImageUpload from './ImageUpload'
import { Partner } from '@/lib/types'
import ConfirmDialog from './ConfirmDialog'
import NoticeModal, { NoticeTone } from './NoticeModal'

export default function AdminPartnersPanel() {
  const [items, setItems] = useState<Partner[]>([])
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [name, setName] = useState('')
  const [role, setRole] = useState('')
  const [logo, setLogo] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [confirming, setConfirming] = useState<Partner | null>(null)
  const [notice, setNotice] = useState<{ title: string; message?: string; tone: NoticeTone } | null>(null)

  async function load() {
    setLoading(true)
    const supabase = createClient()
    const { data } = await supabase
      .from('partners')
      .select('*')
      .order('display_order', { ascending: true })
    setItems((data || []) as Partner[])
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  async function add() {
    if (!name.trim()) {
      setNotice({ title: 'Information', message: 'Le nom du partenaire est obligatoire.', tone: 'info' })
      return
    }
    setSaving(true)
    const supabase = createClient()
    const { error } = await supabase.from('partners').insert({
      name: name.trim(),
      role: role.trim() || null,
      logo_url: logo,
      display_order: items.length,
    })
    setSaving(false)
    if (error) {
      setNotice({ title: 'Erreur', message: error.message, tone: 'error' })
      return
    }
    setNotice({ title: 'Partenaire ajouté', message: `${name.trim()} a été ajouté.`, tone: 'success' })
    setName('')
    setRole('')
    setLogo(null)
    setFormOpen(false)
    load()
  }

  function remove(p: Partner) {
    setConfirming(p)
  }

  async function doRemove() {
    if (!confirming) return
    const supabase = createClient()
    const { error } = await supabase.from('partners').delete().eq('id', confirming.id)
    if (error) {
      setNotice({ title: 'Erreur', message: error.message, tone: 'error' })
      setConfirming(null)
      return
    }
    setNotice({ title: 'Partenaire supprimé', message: `${confirming.name} a été supprimé.`, tone: 'success' })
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
            <Building2 className="w-4 h-4" /> Partenaires affichés sur l&apos;accueil ({items.length})
          </h2>
          <p className="text-[10px] text-gray-500 mt-0.5 max-w-2xl">
            Ajoutez les logos et rôles des partenaires (maisons d&apos;hôtes, galeries, concept-stores…).
          </p>
        </div>
        <button
          onClick={() => setFormOpen((v) => !v)}
          className="px-4 py-2 rounded-lg bg-amber-500 text-black text-[11px] font-bold hover:bg-amber-400 flex items-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" /> Ajouter
        </button>
      </div>

      {formOpen && (
        <div className="bg-gray-900 p-4 rounded-xl border border-amber-500/40 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Titre / Nom</label>
              <input value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Rôle</label>
              <input value={role} onChange={(e) => setRole(e.target.value)} placeholder="ex: Maison d'hôtes partenaire" className={inputClass} />
            </div>
          </div>
          <ImageUpload label="Logo" currentUrl={logo} onUploaded={setLogo} bucket="partners" />
          <button
            onClick={add}
            disabled={saving}
            className="px-4 py-2 rounded bg-amber-500 text-black text-[11px] font-bold hover:bg-amber-400 disabled:opacity-50"
          >
            {saving ? 'Ajout…' : 'Ajouter le partenaire'}
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {items.length === 0 && (
          <p className="text-gray-500 text-sm text-center py-8 col-span-full">Aucun partenaire pour l&apos;instant.</p>
        )}
        {items.map((p) => (
          <div key={p.id} id={`partner-${p.id}`} className="bg-gray-900/80 p-3 rounded-xl border border-white/10 flex items-center gap-3">
            <div className="w-12 h-12 rounded-full border border-amber-500/40 bg-amber-950/20 flex items-center justify-center overflow-hidden shrink-0">
              {p.logo_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.logo_url} alt={p.name} className="w-full h-full object-cover" />
              ) : (
                <Building2 className="w-5 h-5 text-amber-400" />
              )}
            </div>
            <div className="flex-grow min-w-0">
              <h3 className="font-bold text-white text-sm truncate">{p.name}</h3>
              {p.role && <p className="text-[10px] text-gray-500 truncate">{p.role}</p>}
            </div>
            <button
              onClick={() => remove(p)}
              className="px-2.5 py-1.5 rounded bg-red-500/20 text-red-300 text-[10px] font-semibold border border-red-500/40 hover:bg-red-500/30 flex items-center gap-1"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={!!confirming}
        title="Supprimer ce partenaire ?"
        message={confirming ? `Le partenaire « ${confirming.name} » sera retiré de la vitrine.` : undefined}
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
