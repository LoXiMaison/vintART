'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Link2, Save, LayoutGrid } from 'lucide-react'
import { SiteSettings } from '@/lib/types'
import NoticeModal, { NoticeTone } from './NoticeModal'

const SECTIONS: { key: string; label: string }[] = [
  { key: 'stars', label: 'Cartes Star' },
  { key: 'saisons', label: 'Éditions Saisons' },
  { key: 'specialites', label: 'Éditions Spéciales' },
  { key: 'totebags', label: 'Tote Bags' },
  { key: 'autres', label: 'Autres Produits' },
]

export default function AdminSettingsPanel() {
  const [draft, setDraft] = useState<SiteSettings | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState<{ title: string; message?: string; tone: NoticeTone } | null>(null)

  async function load() {
    setLoading(true)
    const supabase = createClient()
    const { data } = await supabase.from('site_settings').select('*').single()
    setDraft(
      (data as SiteSettings) || {
        id: '1',
        phone_number: '',
        facebook_url: '',
        instagram_url: '',
        other_social_url: '',
        section_visibility: {},
        updated_at: new Date().toISOString(),
      }
    )
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  function toggleSection(key: string) {
    setDraft((d) => {
      if (!d) return d
      const sv = { ...(d.section_visibility || {}) }
      const visible = sv[key] !== false
      sv[key] = !visible
      return { ...d, section_visibility: sv }
    })
  }

  async function save() {
    if (!draft) return
    setSaving(true)
    const supabase = createClient()
    const { error } = await supabase.from('site_settings').upsert({
      id: 1,
      phone_number: draft.phone_number,
      facebook_url: draft.facebook_url,
      instagram_url: draft.instagram_url,
      other_social_url: draft.other_social_url,
      section_visibility: draft.section_visibility || {},
      updated_at: new Date().toISOString(),
    })
    setSaving(false)
    if (error) {
      setNotice({ title: 'Erreur', message: error.message, tone: 'error' })
      return
    }
    setNotice({
      title: 'Paramètres enregistrés',
      message: 'Les liens du footer et la visibilité des sections ont été enregistrés.',
      tone: 'success',
    })
  }

  const inputClass =
    'w-full bg-black border border-white/10 rounded px-2 py-1.5 text-xs text-white focus:outline-none focus:border-amber-400'
  const labelClass = 'block text-[10px] text-gray-400 mb-1'

  if (loading) return <p className="text-gray-400 text-sm">Chargement...</p>

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-2">
          <Link2 className="w-4 h-4" /> Liens du Footer & Contact
        </h2>
        <p className="text-[10px] text-gray-500 mt-0.5 max-w-2xl">
          Modifiez en un clic le numéro de téléphone/WhatsApp et les liens sociaux affichés dans le pied de page.
        </p>
      </div>

      <div className="bg-gray-900 p-4 rounded-xl border border-amber-500/40 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>Téléphone / WhatsApp</label>
            <input
              value={draft?.phone_number || ''}
              onChange={(e) => setDraft((d) => (d ? { ...d, phone_number: e.target.value } : d))}
              placeholder="+216 20 123 456"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Lien Facebook</label>
            <input
              value={draft?.facebook_url || ''}
              onChange={(e) => setDraft((d) => (d ? { ...d, facebook_url: e.target.value } : d))}
              placeholder="https://facebook.com/vintart"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Lien Instagram</label>
            <input
              value={draft?.instagram_url || ''}
              onChange={(e) => setDraft((d) => (d ? { ...d, instagram_url: e.target.value } : d))}
              placeholder="https://instagram.com/vintart"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Autre lien social</label>
            <input
              value={draft?.other_social_url || ''}
              onChange={(e) => setDraft((d) => (d ? { ...d, other_social_url: e.target.value } : d))}
              placeholder="https://..."
              className={inputClass}
            />
          </div>
        </div>

        <button
          onClick={save}
          disabled={saving}
          className="px-4 py-2 rounded bg-amber-500 text-black text-[11px] font-bold hover:bg-amber-400 disabled:opacity-50 flex items-center gap-1.5"
        >
          <Save className="w-3 h-3" /> {saving ? 'Enregistrement…' : 'Enregistrer'}
        </button>
      </div>

      <div className="bg-gray-900 p-4 rounded-xl border border-amber-500/40 space-y-3">
        <div className="flex items-center gap-2">
          <LayoutGrid className="w-4 h-4 text-amber-300" />
          <h3 className="text-sm font-bold text-amber-300">Sections de la vitrine</h3>
        </div>
        <p className="text-[10px] text-gray-500">
          Masquez / affichez les blocs côté accueil et catalogue (les sections masquées restent
          accessibles dans l&apos;admin).
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {SECTIONS.map((s) => {
            const visible = !(draft?.section_visibility?.[s.key] === false)
            return (
              <button
                key={s.key}
                type="button"
                onClick={() => toggleSection(s.key)}
                className={`flex items-center justify-between px-3 py-2 rounded-lg border text-left transition-all ${
                  visible ? 'bg-emerald-500/10 border-emerald-500/40' : 'bg-white/5 border-white/10'
                }`}
              >
                <span className="text-[11px] font-semibold text-white">{s.label}</span>
                <span className={`text-[9px] font-bold uppercase ${visible ? 'text-emerald-300' : 'text-gray-500'}`}>
                  {visible ? 'Affiché' : 'Masqué'}
                </span>
              </button>
            )
          })}
        </div>
      </div>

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
