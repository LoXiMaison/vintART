'use client'

import { useEffect } from 'react'
import {
  LayoutDashboard,
  Star,
  Sun,
  Sparkles,
  BookOpen,
  Package,
  Handshake,
  ShoppingBag,
  Boxes,
  Quote,
  Building2,
  Link2,
} from 'lucide-react'
import AdminOverview from './AdminOverview'
import AdminStarsPanel from './AdminStarsPanel'
import AdminSaisonsPanel from './AdminSaisonsPanel'
import AdminSpecialitesPanel from './AdminSpecialitesPanel'
import AdminCataloguePanel from './AdminCataloguePanel'
import AdminOrdersPanel from './AdminOrdersPanel'
import AdminPartenariatsPanel from './AdminPartenariatsPanel'
import AdminProductsSpace from './AdminProductsSpace'
import AdminTestimonialsPanel from './AdminTestimonialsPanel'
import AdminPartnersPanel from './AdminPartnersPanel'
import AdminSettingsPanel from './AdminSettingsPanel'
import { useAdminNotifications } from './AdminNotificationsContext'
import type { AdminTab } from './AdminNotificationsContext'

const NAV: { key: AdminTab; label: string; icon: typeof Star; group: string }[] = [
  { key: 'overview', label: "Vue d'ensemble", icon: LayoutDashboard, group: 'Pilotage' },
  { key: 'stars', label: 'Cartes Stars Carnets', icon: Star, group: 'Carnets' },
  { key: 'saisons', label: 'Éditions Saisons', icon: Sun, group: 'Carnets' },
  { key: 'specialites', label: 'Éditions Spéciales', icon: Sparkles, group: 'Carnets' },
  { key: 'catalogue', label: 'Catalogue Carnets', icon: BookOpen, group: 'Carnets' },
  { key: 'totebags', label: 'Tote Bags', icon: ShoppingBag, group: 'Produits' },
  { key: 'autres', label: 'Autres Produits', icon: Boxes, group: 'Produits' },
  { key: 'temoignages', label: 'Témoignages', icon: Quote, group: 'Social Proof' },
  { key: 'partenaires', label: 'Partenaires', icon: Building2, group: 'Social Proof' },
  { key: 'commandes', label: 'Commandes', icon: Package, group: 'Opérations' },
  { key: 'partenariats', label: 'Demandes Partenariat', icon: Handshake, group: 'Opérations' },
  { key: 'footer', label: 'Liens du Footer', icon: Link2, group: 'Réglages' },
]

const GROUPS = ['Pilotage', 'Carnets', 'Produits', 'Social Proof', 'Opérations', 'Réglages']

export default function AdminDashboard() {
  const { activeTab, setActiveTab, unreadBySection, markSectionRead } = useAdminNotifications()

  useEffect(() => {
    if (activeTab === 'commandes') markSectionRead('commandes')
    else if (activeTab === 'partenariats') markSectionRead('operations')
    else if (activeTab === 'temoignages' || activeTab === 'partenaires') markSectionRead('social')
  }, [activeTab, markSectionRead])

  const sectionUnread = (tab: AdminTab) => {
    if (tab === 'commandes') return unreadBySection.commandes
    if (tab === 'partenariats') return unreadBySection.operations
    if (tab === 'temoignages' || tab === 'partenaires') return unreadBySection.social
    return 0
  }

  const groupUnread = (group: string) => {
    if (group === 'Opérations') return unreadBySection.commandes + unreadBySection.operations
    if (group === 'Social Proof') return unreadBySection.social
    return 0
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-6">
      {/* NAVIGATION LATÉRALE */}
      <aside className="lg:sticky lg:top-24 self-start space-y-5">
        <nav className="bg-black/40 border border-white/10 rounded-2xl p-2 space-y-4">
          {GROUPS.map((group) => {
            const gUnread = groupUnread(group)
            return (
              <div key={group}>
                <p className="px-3 pt-1 pb-1.5 text-[9px] uppercase tracking-[0.2em] text-gray-500 font-bold flex items-center gap-1.5">
                  {group}
                  {gUnread > 0 && (
                    <span className="min-w-[14px] h-[14px] px-1 rounded-full bg-amber-500 text-black text-[8px] font-bold flex items-center justify-center animate-pulse">
                      {gUnread}
                    </span>
                  )}
                </p>
                <div className="space-y-1">
                  {NAV.filter((n) => n.group === group).map((n) => {
                    const Icon = n.icon
                    const active = activeTab === n.key
                    const badge = sectionUnread(n.key)
                    return (
                      <button
                        key={n.key}
                        onClick={() => setActiveTab(n.key)}
                        className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[11px] font-semibold uppercase tracking-wider transition-all ${
                          active
                            ? 'bg-amber-500 text-black'
                            : 'text-gray-400 hover:text-white hover:bg-white/5'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="flex-1 text-left">{n.label}</span>
                        {badge > 0 && (
                          <span className="min-w-[16px] h-[16px] px-1 rounded-full bg-amber-500 text-black text-[8px] font-bold flex items-center justify-center animate-pulse">
                            {badge}
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </nav>
      </aside>

      {/* CONTENU */}
      <div className="min-w-0">
        {activeTab === 'overview' && <AdminOverview />}
        {activeTab === 'stars' && <AdminStarsPanel />}
        {activeTab === 'saisons' && <AdminSaisonsPanel />}
        {activeTab === 'specialites' && <AdminSpecialitesPanel />}
        {activeTab === 'catalogue' && <AdminCataloguePanel />}
        {activeTab === 'totebags' && <AdminProductsSpace category="totebag" />}
        {activeTab === 'autres' && <AdminProductsSpace category="other" />}
        {activeTab === 'temoignages' && <AdminTestimonialsPanel />}
        {activeTab === 'partenaires' && <AdminPartnersPanel />}
        {activeTab === 'commandes' && <AdminOrdersPanel />}
        {activeTab === 'partenariats' && <AdminPartenariatsPanel />}
        {activeTab === 'footer' && <AdminSettingsPanel />}
      </div>
    </div>
  )
}

