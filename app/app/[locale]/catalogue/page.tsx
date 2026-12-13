'use client'

import { useTranslations } from 'next-intl'
import UnifiedCatalogue from '@/components/UnifiedCatalogue'

export default function CataloguePage() {
  const t = useTranslations('catalogue')

  return (
    <div className="max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-6 border-b border-white/10">
        <div>
          <h2 className="font-cinzel text-3xl font-bold text-white">{t('title')}</h2>
          <p className="text-xs text-gray-400 mt-1">{t('subtitle')}</p>
        </div>
      </div>

      <UnifiedCatalogue />
    </div>
  )
}