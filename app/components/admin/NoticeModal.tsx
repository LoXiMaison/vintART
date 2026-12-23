'use client'

import { useEffect } from 'react'
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react'

export type NoticeTone = 'success' | 'error' | 'info'

type NoticeModalProps = {
  open: boolean
  title: string
  message?: string
  tone?: NoticeTone
  onClose: () => void
}

const TONES: Record<NoticeTone, { icon: typeof CheckCircle2; cls: string; iconCls: string }> = {
  success: { icon: CheckCircle2, cls: 'bg-emerald-500/15 border-emerald-500/40', iconCls: 'text-emerald-400' },
  error: { icon: AlertCircle, cls: 'bg-red-500/15 border-red-500/40', iconCls: 'text-red-400' },
  info: { icon: Info, cls: 'bg-amber-500/15 border-amber-500/40', iconCls: 'text-amber-300' },
}

/**
 * Modale de notification réutilisable (remplace window.alert) :
 * succès / erreur / info. Fermeture par Échap / clic extérieur.
 */
export default function NoticeModal({
  open,
  title,
  message,
  tone = 'info',
  onClose,
}: NoticeModalProps) {
  useEffect(() => {
    if (!open) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null
  const T = TONES[tone]
  const Icon = T.icon

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative bg-[#111318] border border-amber-500/30 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl">
        <div className="flex items-start gap-3">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 border ${T.cls}`}>
            <Icon className={`w-5 h-5 ${T.iconCls}`} />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="font-cinzel text-lg font-bold text-white">{title}</h3>
            {message && (
              <p className="text-xs text-gray-400 mt-1 leading-relaxed break-words">{message}</p>
            )}
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-white" aria-label="Fermer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex justify-end pt-2 border-t border-white/10">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-amber-500 text-black text-[11px] font-bold hover:bg-amber-400"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  )
}
