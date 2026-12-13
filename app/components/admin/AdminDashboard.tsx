'use client'

import { useState } from 'react'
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

type Tab =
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

const NAV: { key: Tab; label: string; icon: typeof Star; group: string }[] = [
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
  const [tab, setTab] = useState<Tab>('overview')

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-6">
      {/* NAVIGATION LATÉRALE */}
      <aside className="lg:sticky lg:top-24 self-start space-y-5">
        <nav className="bg-black/40 border border-white/10 rounded-2xl p-2 space-y-4">
          {GROUPS.map((group) => (
            <div key={group}>
              <p className="px-3 pt-1 pb-1.5 text-[9px] uppercase tracking-[0.2em] text-gray-500 font-bold">
                {group}
              </p>
              <div className="space-y-1">
                {NAV.filter((n) => n.group === group).map((n) => {
                  const Icon = n.icon
                  const active = tab === n.key
                  return (
                    <button
                      key={n.key}
                      onClick={() => setTab(n.key)}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[11px] font-semibold uppercase tracking-wider transition-all ${
                        active
                          ? 'bg-amber-500 text-black'
                          : 'text-gray-400 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      {n.label}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </nav>
      </aside>

      {/* CONTENU */}
      <div className="min-w-0">
        {tab === 'overview' && <AdminOverview />}
        {tab === 'stars' && <AdminStarsPanel />}
        {tab === 'saisons' && <AdminSaisonsPanel />}
        {tab === 'specialites' && <AdminSpecialitesPanel />}
        {tab === 'catalogue' && <AdminCataloguePanel />}
        {tab === 'totebags' && <AdminProductsSpace category="totebag" />}
        {tab === 'autres' && <AdminProductsSpace category="other" />}
        {tab === 'temoignages' && <AdminTestimonialsPanel />}
        {tab === 'partenaires' && <AdminPartnersPanel />}
        {tab === 'commandes' && <AdminOrdersPanel />}
        {tab === 'partenariats' && <AdminPartenariatsPanel />}
        {tab === 'footer' && <AdminSettingsPanel />}
      </div>
    </div>
  )
}

