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
} from 'lucide-react'
import AdminOverview from './AdminOverview'
import AdminStarsPanel from './AdminStarsPanel'
import AdminSaisonsPanel from './AdminSaisonsPanel'
import AdminSpecialitesPanel from './AdminSpecialitesPanel'
import AdminCataloguePanel from './AdminCataloguePanel'
import AdminOrdersPanel from './AdminOrdersPanel'
import AdminPartenariatsPanel from './AdminPartenariatsPanel'

type Tab = 'overview' | 'stars' | 'saisons' | 'specialites' | 'catalogue' | 'commandes' | 'partenariats'

const NAV: { key: Tab; label: string; icon: typeof Star; group: string }[] = [
  { key: 'overview', label: 'Vue d\'ensemble', icon: LayoutDashboard, group: 'Pilotage' },
  { key: 'stars', label: 'Cartes Stars', icon: Star, group: 'Espaces de création' },
  { key: 'saisons', label: 'Éditions Saisons', icon: Sun, group: 'Espaces de création' },
  { key: 'specialites', label: 'Éditions Spéciales', icon: Sparkles, group: 'Espaces de création' },
  { key: 'catalogue', label: 'Catalogue Général', icon: BookOpen, group: 'Espaces de création' },
  { key: 'commandes', label: 'Commandes', icon: Package, group: 'Opérations' },
  { key: 'partenariats', label: 'Partenariats', icon: Handshake, group: 'Opérations' },
]

const GROUPS = ['Pilotage', 'Espaces de création', 'Opérations']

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
        {tab === 'commandes' && <AdminOrdersPanel />}
        {tab === 'partenariats' && <AdminPartenariatsPanel />}
      </div>
    </div>
  )
}
