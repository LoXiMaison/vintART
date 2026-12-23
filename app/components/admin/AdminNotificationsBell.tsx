'use client'

import { useEffect, useRef, useState } from 'react'
import { Bell, CheckCheck, Package, Handshake, Quote } from 'lucide-react'
import { useAdminNotifications } from './AdminNotificationsContext'
import type { AdminNotification } from './AdminNotificationsContext'

export default function AdminNotificationsBell() {
  const { notifications, totalUnread, markAllRead, setActiveTab, markSectionRead } =
    useAdminNotifications()
  const [open, setOpen] = useState(false)
  const [toast, setToast] = useState<AdminNotification | null>(null)
  const prevCountRef = useRef(notifications.length)
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (notifications.length > prevCountRef.current && notifications[0]) {
      setToast(notifications[0])
      if (toastTimer.current) clearTimeout(toastTimer.current)
      toastTimer.current = setTimeout(() => setToast(null), 4000)
    }
    prevCountRef.current = notifications.length
  }, [notifications])

  function sectionIcon(n: AdminNotification) {
    if (n.section === 'commandes') return Package
    if (n.section === 'operations') return Handshake
    return Quote
  }

  function scrollToTarget(targetId: string, attempts = 20) {
    const el = document.getElementById(targetId)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' })
      el.classList.remove('notification-highlight')
      // Relance l'animation de surlignage.
      void el.offsetWidth
      el.classList.add('notification-highlight')
      return
    }
    // Ré-essaie pendant que le panneau charge ses données.
    if (attempts > 0) {
      setTimeout(() => scrollToTarget(targetId, attempts - 1), 200)
    }
  }

  function handleClick(n: AdminNotification) {
    setActiveTab(n.tab)
    markSectionRead(n.section)
    setOpen(false)
    setToast(null)
    setTimeout(() => scrollToTarget(n.targetId), 150)
  }

  return (
    <>
      <div className="relative">
        <button
          onClick={() => setOpen((v) => !v)}
          className="relative w-9 h-9 rounded-lg bg-white/5 border border-white/10 hover:border-amber-500/40 transition-all flex items-center justify-center"
          aria-label="Notifications"
        >
          <Bell className="w-4 h-4 text-amber-300" />
          {totalUnread > 0 && (
            <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-amber-500 text-black text-[9px] font-bold flex items-center justify-center animate-pulse">
              {totalUnread}
            </span>
          )}
        </button>

        {open && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} aria-hidden="true" />
            <div className="absolute right-0 top-full mt-2 z-50 w-80 rounded-2xl bg-[#111318]/95 backdrop-blur-md border border-amber-500/30 shadow-2xl p-2 space-y-1">
              <div className="flex items-center justify-between px-2 py-1.5">
                <p className="text-[10px] uppercase tracking-wider text-amber-400 font-bold">
                  Notifications
                </p>
                <button
                  onClick={() => {
                    markAllRead()
                    setOpen(false)
                  }}
                  className="text-[9px] text-gray-400 hover:text-amber-300 flex items-center gap-1"
                >
                  <CheckCheck className="w-3 h-3" /> Tout marquer comme lu
                </button>
              </div>

              {notifications.length === 0 && (
                <p className="text-center text-gray-500 text-[11px] py-6">
                  Aucun événement récent.
                </p>
              )}

              <div className="max-h-80 overflow-y-auto space-y-1">
                {notifications.map((n) => {
                  const Icon = sectionIcon(n)
                  return (
                    <button
                      key={n.id}
                      onClick={() => handleClick(n)}
                      className="w-full flex items-start gap-2.5 px-2 py-2 rounded-xl hover:bg-white/5 text-left"
                    >
                      <Icon className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <p className="text-[11px] text-white font-semibold truncate">{n.title}</p>
                        {n.detail && (
                          <p className="text-[10px] text-gray-400 truncate">{n.detail}</p>
                        )}
                        <p className="text-[9px] text-gray-600">
                          {new Date(n.createdAt).toLocaleString('fr-FR')}
                        </p>
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
          </>
        )}
      </div>

      {toast && (
        <div className="fixed bottom-4 right-4 z-[70] max-w-xs bg-[#111318] border border-amber-500/40 rounded-xl p-3 shadow-2xl">
          <p className="text-[11px] text-white font-semibold">{toast.title}</p>
          {toast.detail && <p className="text-[10px] text-gray-400 truncate">{toast.detail}</p>}
          <button
            onClick={() => handleClick(toast)}
            className="text-[10px] text-amber-300 mt-1 hover:underline"
          >
            Voir
          </button>
        </div>
      )}
    </>
  )
}
