'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useLocale, useTranslations } from 'next-intl'
import { useState } from 'react'
import CurrencySwitch from './CurrencySwitch'
import LocaleSwitch from './LocaleSwitch'
import { User, Menu, X, ShoppingBag, BookOpen, Package } from 'lucide-react'

export default function Header() {
  const t = useTranslations('header')
  const pathname = usePathname()
  const locale = useLocale()
  const [menuOpen, setMenuOpen] = useState(false)

  const navItems = [
    { href: `/${locale}`, label: t('accueil') },
    { href: `/${locale}/catalogue`, label: t('catalogue') },
    { href: `/${locale}/partenariat`, label: t('partenariat') },
  ]

  const universeItems = [
    { href: `/${locale}#tote-bags`, label: t('menu_tote'), icon: ShoppingBag },
    { href: `/${locale}#carnets`, label: t('menu_carnets'), icon: BookOpen },
    { href: `/${locale}#autres-produits`, label: t('menu_autres'), icon: Package },
  ]

  return (
    <header className="sticky top-0 z-50 bg-[#0b0c10]/90 backdrop-blur-md border-b border-amber-900/30 px-4 sm:px-6 py-3">
      <div className="max-w-7xl mx-auto flex justify-between items-center gap-3">
        {/* BRAND */}
        <Link href={`/${locale}`} className="flex items-center gap-3 cursor-pointer shrink-0">
          <div className="w-10 h-10 rounded-full border border-amber-500/40 flex items-center justify-center bg-amber-950/20 gold-glow">
            <span className="font-cinzel text-xl font-bold text-amber-400">V</span>
          </div>
          <div className="hidden sm:block">
            <h1 className="font-cinzel text-lg tracking-widest text-amber-100 font-bold">
              VINT&apos;ART<span className="text-amber-500">.</span>
            </h1>
            <p className="text-[9px] uppercase tracking-widest text-amber-400/60">
              {t('tagline')}
            </p>
          </div>
          {/* Mobile-only tagline: visible from 360px on mobile, hidden below 360px and on desktop */}
          <div className="hidden [@media(min-width:360px)]:block [@media(min-width:640px)]:hidden whitespace-nowrap items-center gap-1">
            <p className="text-[9px] uppercase tracking-widest text-amber-400/60 whitespace-nowrap">
              {t('mobile_tagline')}
            </p>
          </div>
        </Link>

        {/* NAV DESKTOP */}
        <nav className="hidden md:flex items-center space-x-1 bg-black/40 p-1.5 rounded-full border border-white/5">
          {navItems.map((item) => {
            const active = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-5 py-2 rounded-full text-xs font-medium uppercase tracking-wider transition-all ${
                  active
                    ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                    : 'text-gray-400 hover:text-white border border-transparent'
                }`}
              >
                {item.label}
              </Link>
            )
          })}
        </nav>

        {/* ACTIONS */}
        <div className="flex items-center space-x-2">
          <Link
            href={`/${locale}/compte`}
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 border border-white/10 hover:border-amber-500/40 transition-all text-xs font-medium"
          >
            <User className="w-4 h-4 text-amber-400" />
            <span className="hidden lg:inline">{t('cabine')}</span>
          </Link>
          <div className="hidden sm:block">
            <CurrencySwitch />
          </div>
          <div className="hidden sm:block">
            <LocaleSwitch />
          </div>

          {/* BOUTON CIRCULAIRE — sceau / médaillon Vint'ART (univers produits) */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={t('menu_label')}
              aria-expanded={menuOpen}
              className={`w-11 h-11 rounded-full border flex items-center justify-center transition-all gold-glow ${
                menuOpen
                  ? 'bg-amber-500 text-black border-amber-300'
                  : 'bg-amber-950/30 border-amber-500/50 text-amber-300 hover:bg-amber-500/15'
              }`}
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            {menuOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setMenuOpen(false)}
                  aria-hidden="true"
                />
                <nav className="absolute right-0 top-full mt-3 z-50 w-64 rounded-2xl bg-[#111318]/95 backdrop-blur-md border border-amber-500/30 shadow-2xl p-2 space-y-1">
                  <p className="px-3 pt-1 pb-1.5 text-[9px] uppercase tracking-[0.2em] text-amber-400/70 font-bold">
                    {t('menu_title')}
                  </p>
                  {universeItems.map((item) => {
                    const Icon = item.icon
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[11px] font-semibold uppercase tracking-wider transition-all text-gray-300 hover:text-white hover:bg-white/5 border border-transparent"
                      >
                        <Icon className="w-4 h-4 text-amber-400 shrink-0" />
                        {item.label}
                      </Link>
                    )
                  })}
                  <p className="px-3 pt-2 pb-1 text-[9px] uppercase tracking-[0.2em] text-amber-400/70 font-bold border-t border-white/5 mt-1">
                    {t('menu_parametres')}
                  </p>
                  <div className="flex flex-col items-start gap-1 px-2 py-1">
                    <LocaleSwitch />
                    <CurrencySwitch />
                  </div>
                </nav>
              </>
            )}
          </div>
        </div>
      </div>

      {/* NAV MOBILE */}
      <div className="flex md:hidden justify-around mt-4 pt-3 border-t border-white/5 text-[11px]">
        {navItems.map((item) => {
          const active = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              className={active ? 'text-amber-400 font-semibold' : 'text-gray-400'}
            >
              {item.label}
            </Link>
          )
        })}
      </div>
    </header>
  )
}

