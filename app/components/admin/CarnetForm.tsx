'use client'

import { useState } from 'react'
import { Save, X, Clock, Star } from 'lucide-react'
import ImageUpload from './ImageUpload'
import A5Preview from './A5Preview'
import { Carnet } from '@/lib/types'
import { CurrencyCode } from '@/lib/currency/CurrencyContext'
import NoticeModal, { NoticeTone } from './NoticeModal'

export type AdminSpace = 'star' | 'saison' | 'specialite' | 'catalogue'

type CarnetFormProps = {
  space: AdminSpace
  initial: Carnet | null
  saving?: boolean
  onSave: (payload: Partial<Carnet>) => void
  onCancel: () => void
}

const SAISONS = ['Printemps', 'Été', 'Automne', 'Hiver']

const SPACE_LABELS: Record<AdminSpace, string> = {
  star: 'Carte Star (Édition Phare)',
  saison: 'Édition Saison',
  specialite: 'Édition Spéciale',
  catalogue: 'Carnet Catalogue',
}

function emptyCarnet(space: AdminSpace): Carnet {
  const categorie =
    space === 'saison' ? 'saison' : space === 'specialite' ? 'specialite' : 'catalogue'
  return {
    id: 'new',
    titre: '',
    description: '',
    prix: 45,
    image_recto: '',
    image_verso: '',
    is_star: space === 'star',
    expires_at: null,
    has_countdown: false,
    countdown_end_date: null,
    saison: 'Printemps',
    ville: 'Tunis',
    reliure: "Papier d'art",
    stock: 100,
    created_at: new Date().toISOString(),
    numero_edition: '',
    recto_label: 'Recto • Couverture',
    verso_label: 'Verso • Pages intérieures',
    verso_description: 'Cartographie & Prompts',
    devise: 'EUR',
    categorie,
    specialite: '',
    en_avant_saison: false,
    en_avant_specialite: false,
  }
}

function toLocalInput(iso: string | null): string {
  if (!iso) return ''
  const d = new Date(iso)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export default function CarnetForm({ space, initial, saving, onSave, onCancel }: CarnetFormProps) {
  const [draft, setDraft] = useState<Carnet>(initial ?? emptyCarnet(space))
  const [notice, setNotice] = useState<{ title: string; message?: string; tone: NoticeTone } | null>(null)
  const isNew = !initial

  const update = (field: keyof Carnet, value: unknown) => {
    setDraft((d) => ({ ...d, [field]: value }))
  }

  function handleSave() {
    if (!draft.titre.trim()) {
      setNotice({ title: 'Information', message: 'Le titre est obligatoire.', tone: 'info' })
      return
    }
    if (!draft.image_recto) {
      setNotice({ title: 'Information', message: "L'image Recto (format A5) est obligatoire.", tone: 'info' })
      return
    }

    const isStar = space === 'star'
    const categorie =
      space === 'saison' ? 'saison' : space === 'specialite' ? 'specialite' : 'catalogue'
    const hasCountdown = isStar ? draft.has_countdown : false
    const end = hasCountdown ? draft.countdown_end_date : null

    onSave({
      titre: draft.titre,
      description: draft.description,
      prix: draft.prix,
      devise: draft.devise,
      stock: draft.stock,
      reliure: draft.reliure,
      ville: draft.ville,
      saison: draft.saison,
      specialite: draft.specialite,
      numero_edition: draft.numero_edition,
      recto_label: draft.recto_label,
      verso_label: draft.verso_label,
      verso_description: draft.verso_description,
      image_recto: draft.image_recto,
      image_verso: draft.image_verso,
      is_star: isStar,
      categorie,
      has_countdown: hasCountdown,
      countdown_end_date: end,
      expires_at: end,
      en_avant_saison: space === 'saison' ? draft.en_avant_saison : false,
      en_avant_specialite: space === 'specialite' ? draft.en_avant_specialite : false,
    })
  }

  const inputClass =
    'w-full bg-black border border-white/10 rounded px-2 py-1.5 text-xs text-white focus:outline-none focus:border-amber-400'
  const labelClass = 'block text-[10px] text-gray-400 mb-1'

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-4">
      <div className="bg-gray-900 p-4 rounded-xl border border-amber-500/40 space-y-3">
        <div className="flex justify-between items-center pb-2 border-b border-white/10">
          <h3 className="text-sm font-bold text-amber-300 flex items-center gap-1.5">
            {space === 'star' && <Star className="w-4 h-4" />}
            {isNew ? `Créer — ${SPACE_LABELS[space]}` : `Modifier — ${SPACE_LABELS[space]}`}
          </h3>
          <button onClick={onCancel} className="text-gray-400 hover:text-white" aria-label="Fermer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-2">
            <label className={labelClass}>Titre *</label>
            <input
              type="text"
              value={draft.titre}
              onChange={(e) => update('titre', e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="col-span-2">
            <label className={labelClass}>
              {space === 'star' ? 'Sous-titre / Ville' : 'Ville'}
            </label>
            <input
              type="text"
              value={draft.ville || ''}
              onChange={(e) => update('ville', e.target.value)}
              placeholder="ex: Sidi Bou Saïd"
              className={inputClass}
            />
          </div>
          <div className="col-span-2">
            <label className={labelClass}>Description courte</label>
            <textarea
              rows={2}
              value={draft.description || ''}
              onChange={(e) => update('description', e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Prix *</label>
            <input
              type="number"
              value={draft.prix}
              onChange={(e) => update('prix', parseFloat(e.target.value) || 0)}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Devise</label>
            <select
              value={draft.devise || 'EUR'}
              onChange={(e) => update('devise', e.target.value)}
              className={inputClass}
            >
              <option value="EUR">EUR (€)</option>
              <option value="USD">USD ($)</option>
              <option value="TND">TND (DT)</option>
            </select>
          </div>
          <div>
            <label className={labelClass}>Stock</label>
            <input
              type="number"
              value={draft.stock}
              onChange={(e) => update('stock', parseInt(e.target.value) || 0)}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Reliure</label>
            <input
              type="text"
              value={draft.reliure || ''}
              onChange={(e) => update('reliure', e.target.value)}
              className={inputClass}
            />
          </div>

          {space === 'saison' && (
            <div className="col-span-2">
              <label className={labelClass}>Saison / Couleur d&apos;accent</label>
              <select
                value={draft.saison || 'Printemps'}
                onChange={(e) => update('saison', e.target.value)}
                className={inputClass}
              >
                {SAISONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          )}

          {space === 'specialite' && (
            <div className="col-span-2">
              <label className={labelClass}>Intitulé de l&apos;édition spéciale</label>
              <input
                type="text"
                value={draft.specialite || ''}
                onChange={(e) => update('specialite', e.target.value)}
                placeholder="ex: Bataille de Carthage, Sidi Bou Saïd…"
                className={inputClass}
              />
            </div>
          )}

          <div>
            <label className={labelClass}>N° Édition</label>
            <input
              type="text"
              value={draft.numero_edition || ''}
              onChange={(e) => update('numero_edition', e.target.value)}
              placeholder="ex: 001"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Label Recto</label>
            <input
              type="text"
              value={draft.recto_label || ''}
              onChange={(e) => update('recto_label', e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Label Verso</label>
            <input
              type="text"
              value={draft.verso_label || ''}
              onChange={(e) => update('verso_label', e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Texte Verso</label>
            <input
              type="text"
              value={draft.verso_description || ''}
              onChange={(e) => update('verso_description', e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        {/* IMAGES RECTO / VERSO */}
        <div className="grid grid-cols-2 gap-3 pt-1">
          <ImageUpload
            label="Image Recto (format A5) *"
            currentUrl={draft.image_recto || null}
            onUploaded={(url) => update('image_recto', url)}
          />
          <ImageUpload
            label="Image Verso (format A5)"
            currentUrl={draft.image_verso || null}
            onUploaded={(url) => update('image_verso', url)}
          />
        </div>
        {/* MODULE HORLOGE — uniquement pour les cartes Star */}
        {space === 'star' && (
          <div className="bg-black/40 border border-amber-500/20 rounded-lg p-3 space-y-2">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-[11px] text-gray-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.has_countdown}
                  onChange={(e) => update('has_countdown', e.target.checked)}
                  className="accent-amber-500"
                />
                <Clock className="w-3.5 h-3.5 text-amber-400" />
                Activer le compte à rebours (Édition Limitée)
              </label>
              <span className={`text-[9px] font-bold uppercase ${draft.has_countdown ? 'text-amber-300' : 'text-gray-500'}`}>
                {draft.has_countdown ? 'Oui' : 'Non'}
              </span>
            </div>

            {draft.has_countdown && (
              <>
                <div>
                  <label className={labelClass}>Date et heure de fin</label>
                  <input
                    type="datetime-local"
                    value={toLocalInput(draft.countdown_end_date)}
                    onChange={(e) => {
                      const v = e.target.value
                      update('countdown_end_date', v ? new Date(v).toISOString() : null)
                    }}
                    className={inputClass}
                  />
                </div>
                <p className="text-[10px] text-amber-300/90 bg-amber-500/10 border border-amber-500/30 rounded p-2">
                  ⏳ À la fin du décompte (00:00:00), ce visuel disparaîtra automatiquement du site,
                  côté client et serveur.
                </p>
              </>
            )}
          </div>
        )}

        {/* MISE EN AVANT — Saisons / Spéciales */}
        {space === 'saison' && (
          <label className="flex items-center gap-2 text-[11px] text-gray-300 cursor-pointer bg-black/40 p-2 rounded border border-white/5">
            <input
              type="checkbox"
              checked={draft.en_avant_saison}
              onChange={(e) => update('en_avant_saison', e.target.checked)}
              className="accent-amber-500"
            />
            🌸 Mettre en avant dans la grille « Saisons » de l&apos;accueil
          </label>
        )}
        {space === 'specialite' && (
          <label className="flex items-center gap-2 text-[11px] text-gray-300 cursor-pointer bg-black/40 p-2 rounded border border-white/5">
            <input
              type="checkbox"
              checked={draft.en_avant_specialite}
              onChange={(e) => update('en_avant_specialite', e.target.checked)}
              className="accent-amber-500"
            />
            ✨ Mettre en avant dans la grille « Spéciales » de l&apos;accueil
          </label>
        )}

        {space !== 'star' && (
          <p className="text-[10px] text-gray-500 -mt-1">
            Ce carnet apparaîtra également automatiquement dans le Catalogue (synchronisation), en
            plus de sa section dédiée.
          </p>
        )}

        <div className="flex gap-2 pt-2 border-t border-white/10">
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-4 py-2 rounded bg-amber-500 text-black text-[11px] font-bold hover:bg-amber-400 disabled:opacity-50 flex items-center gap-1.5"
          >
            <Save className="w-3 h-3" /> {saving ? 'Enregistrement…' : isNew ? 'Créer' : 'Enregistrer'}
          </button>
          <button
            onClick={onCancel}
            className="px-4 py-2 rounded bg-white/5 text-gray-300 text-[11px] hover:bg-white/10 flex items-center gap-1.5"
          >
            <X className="w-3 h-3" /> Annuler
          </button>
        </div>
      </div>

      {/* APERÇU LIVE A5 */}
      <A5Preview
        titre={draft.titre}
        prix={draft.prix}
        devise={(draft.devise as CurrencyCode) || 'EUR'}
        imageRecto={draft.image_recto || null}
        imageVerso={draft.image_verso || null}
        rectoLabel={draft.recto_label}
        versoLabel={draft.verso_label}
        versoDescription={draft.verso_description}
        hasCountdown={space === 'star' ? draft.has_countdown : false}
        countdownEndDate={draft.countdown_end_date}
        ville={draft.ville}
        saison={draft.saison}
        specialite={draft.specialite}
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
