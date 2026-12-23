'use client'

import { useEffect, useRef, useState } from 'react'
import { Plus } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import CarnetForm, { AdminSpace } from './CarnetForm'
import CarnetList from './CarnetList'
import { Carnet } from '@/lib/types'
import ConfirmDialog from './ConfirmDialog'
import NoticeModal, { NoticeTone } from './NoticeModal'

const SPACE_TITLES: Record<AdminSpace, string> = {
  star: 'Les 3 Cartes Stars (Éditions Phares)',
  saison: 'Éditions Saisons',
  specialite: 'Éditions Spéciales',
  catalogue: 'Catalogue Général',
}

const SPACE_HINTS: Record<AdminSpace, string> = {
  star: 'Maximum 3 cartes. Chaque édition peut porter un compte à rebours limité.',
  saison: 'Ces carnets apparaissent dans leur section Saison ET dans le Catalogue (synchronisation automatique).',
  specialite: 'Ces carnets apparaissent dans leur section Spéciale ET dans le Catalogue (synchronisation automatique).',
  catalogue: 'Carnets ajoutés directement au catalogue. Les carnets Saisons & Spéciales y apparaissent aussi, avec leur source.',
}

export default function AdminCarnetsSpace({ space }: { space: AdminSpace }) {
  const [items, setItems] = useState<Carnet[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<Carnet | null>(null)
  const [creating, setCreating] = useState(false)
  const [saving, setSaving] = useState(false)
  const [confirming, setConfirming] = useState<Carnet | null>(null)
  const [notice, setNotice] = useState<{ title: string; message?: string; tone: NoticeTone } | null>(null)
  const formRef = useRef<HTMLDivElement>(null)

  async function load() {
    setLoading(true)
    const supabase = createClient()

    let data: Carnet[] | null = null
    if (space === 'star') {
      const res = await supabase
        .from('carnets')
        .select('*')
        .eq('is_star', true)
        .order('created_at', { ascending: true })
      data = (res.data as Carnet[]) || null
    } else if (space === 'saison') {
      const res = await supabase
        .from('carnets')
        .select('*')
        .eq('categorie', 'saison')
        .eq('is_star', false)
        .order('created_at', { ascending: true })
      data = (res.data as Carnet[]) || null
    } else if (space === 'specialite') {
      const res = await supabase
        .from('carnets')
        .select('*')
        .eq('categorie', 'specialite')
        .eq('is_star', false)
        .order('created_at', { ascending: true })
      data = (res.data as Carnet[]) || null
    } else {
      // Catalogue = tous les carnets non-star (directs + saisons + spéciales).
      const res = await supabase
        .from('carnets')
        .select('*')
        .eq('is_star', false)
        .order('created_at', { ascending: true })
      data = (res.data as Carnet[]) || null
    }

    setItems(data || [])
    setLoading(false)
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [space])

  // Défile doucement vers le formulaire lors d'une édition / création.
  useEffect(() => {
    if ((creating || editing) && formRef.current) {
      formRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [creating, editing])

  function startCreate() {
    if (space === 'star' && items.length >= 3) {
      setNotice({
        title: 'Limite atteinte',
        message: "Il ne peut y avoir que 3 cartes Stars maximum. Dépubliez-en une avant d'en créer une nouvelle.",
        tone: 'info',
      })
      return
    }
    setEditing(null)
    setCreating(true)
  }

  async function save(payload: Partial<Carnet>, isNew: boolean) {
    setSaving(true)
    const supabase = createClient()
    const { error } = isNew
      ? await supabase.from('carnets').insert(payload)
      : await supabase.from('carnets').update(payload).eq('id', editing?.id)

    setSaving(false)
    if (error) {
      setNotice({ title: 'Erreur', message: error.message, tone: 'error' })
      return
    }
    setNotice({
      title: 'Carnet enregistré',
      message: isNew ? 'Le carnet a été créé.' : 'Le carnet a été enregistré.',
      tone: 'success',
    })
    setEditing(null)
    setCreating(false)
    load()
  }

  function remove(c: Carnet) {
    setConfirming(c)
  }

  async function doRemove() {
    if (!confirming) return
    const supabase = createClient()
    const { error } = await supabase.from('carnets').delete().eq('id', confirming.id)
    if (error) {
      setNotice({ title: 'Erreur', message: error.message, tone: 'error' })
      setConfirming(null)
      return
    }
    setNotice({ title: 'Carnet supprimé', message: `« ${confirming.titre} » a été supprimé.`, tone: 'success' })
    setConfirming(null)
    load()
  }

  async function toggleStar(c: Carnet) {
    const supabase = createClient()
    const { error } = await supabase.from('carnets').update({ is_star: !c.is_star }).eq('id', c.id)
    if (error) {
      setNotice({ title: 'Erreur', message: error.message, tone: 'error' })
      return
    }
    load()
  }

  if (loading) return <p className="text-gray-400 text-sm">Chargement...</p>

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap justify-between items-center gap-3">
        <div>
          <h2 className="text-xs font-bold uppercase tracking-wider text-amber-400">
            {SPACE_TITLES[space]} ({items.length})
          </h2>
          <p className="text-[10px] text-gray-500 mt-0.5 max-w-2xl">{SPACE_HINTS[space]}</p>
        </div>
        <button
          onClick={startCreate}
          className="px-4 py-2 rounded-lg bg-amber-500 text-black text-[11px] font-bold hover:bg-amber-400 flex items-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" /> Nouveau
        </button>
      </div>

      {(creating || editing) && (
        <div ref={formRef}>
          <CarnetForm
            space={space}
            initial={editing}
            saving={saving}
            onSave={(payload) => save(payload, creating)}
            onCancel={() => {
              setEditing(null)
              setCreating(false)
            }}
          />
        </div>
      )}

      <CarnetList
        items={items}
        onEdit={(c) => {
          setEditing(c)
          setCreating(false)
        }}
        onDelete={remove}
        onToggleStar={space === 'star' ? toggleStar : undefined}
      />

      <ConfirmDialog
        open={!!confirming}
        title="Supprimer ce carnet ?"
        message={confirming ? `Le carnet « ${confirming.titre} » sera définitivement supprimé.` : undefined}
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
