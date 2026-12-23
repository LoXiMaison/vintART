'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { createClient } from '@/lib/supabase/client'
import type { RealtimePostgresChangesPayload } from '@supabase/supabase-js'

export type AdminTab =
  | 'overview'
  | 'stars'
  | 'saisons'
  | 'specialites'
  | 'catalogue'
  | 'totebags'
  | 'autres'
  | 'temoignages'
  | 'partenaires'
  | 'commandes'
  | 'partenariats'
  | 'footer'

export type AdminSection = 'commandes' | 'operations' | 'social'

export type AdminNotification = {
  id: string
  section: AdminSection
  tab: AdminTab
  title: string
  detail: string
  createdAt: string
  /** id/ancre DOM de l'élément cible (ex: `order-<id>`) pour le scroll. */
  targetId: string
}

type AdminNotificationsContextValue = {
  activeTab: AdminTab
  setActiveTab: (tab: AdminTab) => void
  notifications: AdminNotification[]
  unreadBySection: Record<AdminSection, number>
  totalUnread: number
  markAllRead: () => void
  markSectionRead: (section: AdminSection) => void
}

const AdminNotificationsContext = createContext<AdminNotificationsContextValue | null>(null)

const LS_KEY = 'vintart_admin_lastread'

type LastRead = Record<AdminSection, string>

const EMPTY_LAST_READ: LastRead = { commandes: '', operations: '', social: '' }
const EMPTY_UNREAD: Record<AdminSection, number> = { commandes: 0, operations: 0, social: 0 }

function readLastRead(): LastRead {
  try {
    const raw = localStorage.getItem(LS_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<LastRead>
      return {
        commandes: typeof parsed.commandes === 'string' ? parsed.commandes : '',
        operations: typeof parsed.operations === 'string' ? parsed.operations : '',
        social: typeof parsed.social === 'string' ? parsed.social : '',
      }
    }
  } catch {
    /* ignore */
  }
  return { ...EMPTY_LAST_READ }
}

function writeLastRead(lastRead: LastRead) {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(lastRead))
  } catch {
    /* ignore */
  }
}

function sectionOfTab(tab: AdminTab): AdminSection | null {
  if (tab === 'commandes') return 'commandes'
  if (tab === 'partenariats') return 'operations'
  if (tab === 'temoignages' || tab === 'partenaires') return 'social'
  return null
}

export function AdminNotificationsProvider({ children }: { children: React.ReactNode }) {
  const [activeTab, setActiveTabState] = useState<AdminTab>('overview')
  const [notifications, setNotifications] = useState<AdminNotification[]>([])
  const [unreadBySection, setUnreadBySection] = useState<Record<AdminSection, number>>({
    ...EMPTY_UNREAD,
  })

  const lastReadRef = useRef<LastRead>({ ...EMPTY_LAST_READ })
  const activeTabRef = useRef<AdminTab>('overview')

  const setActiveTab = useCallback((tab: AdminTab) => {
    activeTabRef.current = tab
    setActiveTabState(tab)
  }, [])

  const markSectionRead = useCallback((section: AdminSection) => {
    const next = { ...lastReadRef.current, [section]: new Date().toISOString() }
    lastReadRef.current = next
    writeLastRead(next)
    setUnreadBySection((prev) => ({ ...prev, [section]: 0 }))
  }, [])

  const markAllRead = useCallback(() => {
    const now = new Date().toISOString()
    const next: LastRead = { commandes: now, operations: now, social: now }
    lastReadRef.current = next
    writeLastRead(next)
    setUnreadBySection({ ...EMPTY_UNREAD })
  }, [])

  const refresh = useCallback(async () => {
    const supabase = createClient()
    const lastRead = lastReadRef.current

    const [orders, messages, partnerships, testimonials, partners] = await Promise.all([
      supabase.from('orders').select('id,numero_suivi,client_nom,created_at').order('created_at', { ascending: false }).limit(5),
      supabase.from('order_messages').select('id,order_id,sender_type,message,created_at').eq('sender_type', 'client').order('created_at', { ascending: false }).limit(5),
      supabase.from('partnerships').select('id,etablissement,created_at').order('created_at', { ascending: false }).limit(5),
      supabase.from('testimonials').select('id,author_name,created_at').order('created_at', { ascending: false }).limit(5),
      supabase.from('partners').select('id,name,created_at').order('created_at', { ascending: false }).limit(5),
    ])

    const built: AdminNotification[] = []
    const counts: Record<AdminSection, number> = { ...EMPTY_UNREAD }

    const push = (
      section: AdminSection,
      tab: AdminTab,
      targetId: string,
      id: string,
      title: string,
      detail: string,
      createdAt: string | null
    ) => {
      if (!createdAt) return
      built.push({ id: `${section}-${id}`, section, tab, title, detail, createdAt, targetId })
      if (createdAt > lastRead[section]) counts[section] += 1
    }

    ;((orders.data || []) as Record<string, unknown>[]).forEach((o) =>
      push('commandes', 'commandes', `order-${o.id}`, String(o.id), `Nouvelle commande ${o.numero_suivi ?? ''}`, String(o.client_nom ?? ''), (o.created_at as string) ?? null)
    )
    ;((messages.data || []) as Record<string, unknown>[]).forEach((m) =>
      push('commandes', 'commandes', `order-${m.order_id}`, String(m.id), 'Nouveau message client', String(m.message ?? ''), (m.created_at as string) ?? null)
    )
    ;((partnerships.data || []) as Record<string, unknown>[]).forEach((p) =>
      push('operations', 'partenariats', `partnership-${p.id}`, String(p.id), 'Nouvelle demande partenariat', String(p.etablissement ?? ''), (p.created_at as string) ?? null)
    )
    ;((testimonials.data || []) as Record<string, unknown>[]).forEach((t) =>
      push('social', 'temoignages', `testimonial-${t.id}`, String(t.id), 'Nouveau témoignage', String(t.author_name ?? ''), (t.created_at as string) ?? null)
    )
    ;((partners.data || []) as Record<string, unknown>[]).forEach((p) =>
      push('social', 'partenaires', `partner-${p.id}`, String(p.id), 'Nouveau partenaire', String(p.name ?? ''), (p.created_at as string) ?? null)
    )

    built.sort((a, b) => (b.createdAt > a.createdAt ? 1 : -1))

    // Auto-marquage de la section actuellement affichée.
    const viewing = sectionOfTab(activeTabRef.current)
    if (viewing) {
      lastReadRef.current = { ...lastReadRef.current, [viewing]: new Date().toISOString() }
      writeLastRead(lastReadRef.current)
      counts[viewing] = 0
    }

    setNotifications(built)
    setUnreadBySection(counts)
  }, [])

  useEffect(() => {
    // Initialisation du seuil de lecture : évite de marquer l'existant comme non-lu.
    const existing = readLastRead()
    if (!existing.commandes && !existing.operations && !existing.social) {
      const seeded: LastRead = {
        commandes: new Date().toISOString(),
        operations: new Date().toISOString(),
        social: new Date().toISOString(),
      }
      lastReadRef.current = seeded
      writeLastRead(seeded)
    } else {
      lastReadRef.current = existing
    }

    const supabase = createClient()
    refresh()

    const upsertNotification = (
      section: AdminSection,
      tab: AdminTab,
      targetId: string,
      prefix: string,
      title: string,
      detail: string,
      createdAt: string
    ) => {
      if (createdAt <= lastReadRef.current[section]) return
      setNotifications((prev) =>
        [
          { id: `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, section, tab, title, detail, createdAt, targetId },
          ...prev,
        ].slice(0, 30)
      )
      if (sectionOfTab(activeTabRef.current) !== section) {
        setUnreadBySection((prev) => ({ ...prev, [section]: prev[section] + 1 }))
      }
    }

    const channel = supabase
      .channel('admin-notifications')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'orders' },
        (payload: RealtimePostgresChangesPayload<Record<string, unknown>>) => {
          const row = payload.new as Record<string, unknown>
          upsertNotification('commandes', 'commandes', `order-${row?.id ?? ''}`, 'cmd', `Nouvelle commande ${row?.numero_suivi ?? ''}`, String(row?.client_nom ?? ''), (row?.created_at as string) ?? new Date().toISOString())
        }
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'order_messages' },
        (payload: RealtimePostgresChangesPayload<Record<string, unknown>>) => {
          const row = payload.new as Record<string, unknown>
          if (row?.sender_type !== 'client') return
          upsertNotification('commandes', 'commandes', `order-${row?.order_id ?? ''}`, 'msg', 'Nouveau message client', String(row?.message ?? ''), (row?.created_at as string) ?? new Date().toISOString())
        }
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'partnerships' },
        (payload: RealtimePostgresChangesPayload<Record<string, unknown>>) => {
          const row = payload.new as Record<string, unknown>
          upsertNotification('operations', 'partenariats', `partnership-${row?.id ?? ''}`, 'part', 'Nouvelle demande partenariat', String(row?.etablissement ?? ''), (row?.created_at as string) ?? new Date().toISOString())
        }
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'testimonials' },
        (payload: RealtimePostgresChangesPayload<Record<string, unknown>>) => {
          const row = payload.new as Record<string, unknown>
          upsertNotification('social', 'temoignages', `testimonial-${row?.id ?? ''}`, 'tem', 'Nouveau témoignage', String(row?.author_name ?? ''), (row?.created_at as string) ?? new Date().toISOString())
        }
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'partners' },
        (payload: RealtimePostgresChangesPayload<Record<string, unknown>>) => {
          const row = payload.new as Record<string, unknown>
          upsertNotification('social', 'partenaires', `partner-${row?.id ?? ''}`, 'ptr', 'Nouveau partenaire', String(row?.name ?? ''), (row?.created_at as string) ?? new Date().toISOString())
        }
      )
      .subscribe()

    // Repli : polling léger (fonctionne aussi sans Realtime / sans Supabase).
    const interval = setInterval(() => {
      refresh()
    }, 30000)

    return () => {
      clearInterval(interval)
      supabase.removeChannel(channel)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const totalUnread = unreadBySection.commandes + unreadBySection.operations + unreadBySection.social

  const value = useMemo<AdminNotificationsContextValue>(
    () => ({
      activeTab,
      setActiveTab,
      notifications,
      unreadBySection,
      totalUnread,
      markAllRead,
      markSectionRead,
    }),
    [activeTab, setActiveTab, notifications, unreadBySection, totalUnread, markAllRead, markSectionRead]
  )

  return <AdminNotificationsContext.Provider value={value}>{children}</AdminNotificationsContext.Provider>
}

export function useAdminNotifications() {
  const ctx = useContext(AdminNotificationsContext)
  if (!ctx) throw new Error('useAdminNotifications must be used inside AdminNotificationsProvider')
  return ctx
}
