'use client'

import { useEffect } from 'react'
import { AlertTriangle, X } from 'lucide-react'

type ConfirmDialogProps = {
  open: boolean
  title: string
  message?: string
  confirmLabel?: string
  cancelLabel?: string
  danger?: boolean
  loading?: boolean
  onConfirm: () => void
  onCancel: () => void
}

/**
 * Modale de confirmation réutilisable (remplace window.confirm).
 * Overlay sombre + backdrop-blur, fermeture par Échap / clic extérieur.
 */
export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirmer',
  cancelLabel = 'Annuler',
  danger = true,
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  useEffect(() => {
    if (!open) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onCancel()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onCancel])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onCancel}
        aria-hidden="true"
      />
      <div className="relative bg-[#111318] border border-amber-500/30 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl">
        <div className="flex items-start gap-3">
          <div
            className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 border ${
              danger
                ? 'bg-red-500/15 border-red-500/40 text-red-400'
                : 'bg-amber-500/15 border-amber-500/40 text-amber-300'
            }`}
          >
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="font-cinzel text-lg font-bold text-white">{title}</h3>
            {message && (
              <p className="text-xs text-gray-400 mt-1 leading-relaxed break-words">{message}</p>
            )}
          </div>
          <button onClick={onCancel} className="text-gray-500 hover:text-white" aria-label="Fermer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex gap-2 justify-end pt-2 border-t border-white/10">
          <button
            onClick={onCancel}
            disabled={loading}
            className="px-4 py-2 rounded-lg bg-white/5 text-gray-300 text-[11px] font-semibold hover:bg-white/10 disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className={`px-4 py-2 rounded-lg text-[11px] font-bold disabled:opacity-50 ${
              danger
                ? 'bg-red-500 text-white hover:bg-red-400'
                : 'bg-amber-500 text-black hover:bg-amber-400'
            }`}
          >
            {loading ? '...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
