'use client'

import Link from 'next/link'
import { useLocale } from 'next-intl'
import { useCurrency, CurrencyCode } from '@/lib/currency/CurrencyContext'
import A5CardVisual from './A5CardVisual'

type ProductCardProps = {
  id: string
  title: string
  categoryLabel: string
  price: number
  devise?: string | null
  imageRecto: string
  imageVerso?: string | null
}

/**
 * Carte produit compacte (Tote Bags & Autres Produits) au même format,
 * mêmes proportions et même logique de flip Recto/Verso que les carnets.
 */
export default function ProductCard({
  id,
  title,
  categoryLabel,
  price,
  devise,
  imageRecto,
  imageVerso,
}: ProductCardProps) {
  const { format } = useCurrency()
  const locale = useLocale()

  return (
    <Link
      href={`/${locale}/commande/${id}`}
      className="bg-gradient-to-b from-gray-900/70 to-black rounded-xl p-3 gold-border hover:border-amber-500/50 hover:gold-glow transition-all group cursor-pointer block"
    >
      <div className="mb-3 flex items-center justify-center">
        <A5CardVisual
          recto={imageRecto}
          verso={imageVerso}
          frameClass="h-64"
        />
      </div>
      <span className="text-[9px] uppercase tracking-widest text-amber-400 font-bold">
        {categoryLabel}
      </span>
      <h4 className="text-xs font-bold text-white mt-0.5">{title}</h4>
      <p className="text-[11px] text-gray-400 mt-1">
        {format(price, (devise as CurrencyCode) || 'EUR')}
      </p>
    </Link>
  )
}
